package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.PedidoResponse;
import com.ingressos.sistemaingressos.dto.ResultadoRisco;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.SinaisRisco;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.repository.PedidoRepository;
import com.ingressos.sistemaingressos.repository.SetorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CicloPedidoService {
    private static final Map<StatusPedido, Set<StatusPedido>> PERMITIDAS = Map.of(
            StatusPedido.AGUARDANDO_PAGAMENTO,
            Set.of(StatusPedido.PAGO, StatusPedido.EM_ANALISE,
                    StatusPedido.CANCELADO, StatusPedido.EXPIRADO),
            StatusPedido.EM_ANALISE, Set.of(StatusPedido.PAGO, StatusPedido.RECUSADO),
            StatusPedido.PAGO, Set.of(StatusPedido.REEMBOLSADO));

    private static final Set<StatusPedido> LIBERAM_ESTOQUE = Set.of(
            StatusPedido.CANCELADO, StatusPedido.EXPIRADO,
            StatusPedido.RECUSADO, StatusPedido.REEMBOLSADO);

    private final PedidoRepository pedidoRepository;
    private final SetorRepository setorRepository;
    private final UsuarioLogadoService usuarioLogadoService;
    private final AntifraudeService antifraudeService;

    @Transactional
    public PedidoResponse pagar(Long id) {
        Pedido pedido = buscarDoCliente(id);

        if (pedido.getStatus() == StatusPedido.EXPIRADO
                || LocalDateTime.now().isAfter(pedido.getDataExpiracao())) {
            throw new NegocioException("Pedido expirado não pode ser pago");
        }
        if (pedido.getStatus() != StatusPedido.AGUARDANDO_PAGAMENTO) {
            throw new NegocioException("Transição inválida");
        }

        ResultadoRisco risco = antifraudeService.avaliar(pedido);
        pedido.setScoreRisco(risco.score());
        pedido.setOrigemRisco(risco.origem());
        pedido.setSinaisRisco(SinaisRisco.de(risco.dados()));
        pedido.setDataPagamento(LocalDateTime.now());

        transicionar(pedido, risco.altoRisco()
                ? StatusPedido.EM_ANALISE : StatusPedido.PAGO);

        return PedidoResponse.de(pedido, pedido.getIngressos());
    }

    @Transactional
    public PedidoResponse cancelar(Long id) {
        Pedido pedido = buscarDoCliente(id);
        LocalDateTime agora = LocalDateTime.now();

        if (pedido.getStatus() == StatusPedido.AGUARDANDO_PAGAMENTO) {
            pedido.setDataCancelamento(agora);
            transicionar(pedido, StatusPedido.CANCELADO);

        } else if (pedido.getStatus() == StatusPedido.PAGO) {
            LocalDateTime dataEvento = pedido.getIngressos().getFirst()
                    .getSetor().getEvento().getDataHora();
            if (!dataEvento.minusHours(48).isAfter(agora)) {
                throw new NegocioException(
                        "Cancelamento permitido só até 48h antes do evento");
            }
            pedido.setDataCancelamento(agora);
            pedido.setValorReembolsado(pedido.getValorTotal());
            pedido.setDataReembolso(agora);
            transicionar(pedido, StatusPedido.REEMBOLSADO);

        } else {
            throw new NegocioException("Transição inválida");
        }
        return PedidoResponse.de(pedido, pedido.getIngressos());
    }

    // Valida a transição e devolve o estoque.
    public void transicionar(Pedido pedido, StatusPedido novo) {
        if (!PERMITIDAS.getOrDefault(pedido.getStatus(), Set.of()).contains(novo)) {
            throw new NegocioException("Transição inválida");
        }
        pedido.setStatus(novo);
        pedidoRepository.save(pedido);

        if (LIBERAM_ESTOQUE.contains(novo) && !pedido.getIngressos().isEmpty()) {
            Long setorId = pedido.getIngressos().getFirst().getSetor().getId();
            setorRepository.liberar(setorId, pedido.getIngressos().size());
        }
    }

    private Pedido buscarDoCliente(Long id) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Pedido não encontrado", HttpStatus.NOT_FOUND));
        Long clienteId = usuarioLogadoService.clienteAtual().getId();
        if (!pedido.getCliente().getId().equals(clienteId)) {   // RN11
            throw new NegocioException("Sem permissão", HttpStatus.FORBIDDEN);
        }
        return pedido;
    }
}

