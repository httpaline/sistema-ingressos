package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.AdminPedidoResponse;
import com.ingressos.sistemaingressos.dto.AnaliseRiscoResponse;
import com.ingressos.sistemaingressos.dto.HistoricoAnaliseResponse;
import com.ingressos.sistemaingressos.dto.SinalRisco;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.Cliente;
import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.SinaisRisco;
import com.ingressos.sistemaingressos.model.enums.ResultadoAnalise;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.repository.PedidoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// Monta a tela de detalhes de um pedido para a admin decidir.
@Service
@RequiredArgsConstructor
public class AnaliseRiscoService {

    private final PedidoRepository pedidoRepository;
    private final AntifraudeService antifraudeService;

    @Transactional(readOnly = true)
    public AnaliseRiscoResponse detalhar(Long pedidoId) {
        Pedido pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new NegocioException("Pedido não encontrado", HttpStatus.NOT_FOUND));

        SinaisRisco sinaisSalvos = pedido.getSinaisRisco();
        boolean registrados = sinaisSalvos != null && sinaisSalvos.getQuantidade() != null;
        List<SinalRisco> sinais = registrados
                ? antifraudeService.explicar(sinaisSalvos, pedido.getOrigemRisco())
                : List.of();

        AnaliseRiscoResponse.HistoricoCliente historico = historicoDa(pedido.getCliente());
        AnaliseRiscoResponse.Decisao decisao = pedido.getDataDecisao() == null ? null
                : new AnaliseRiscoResponse.Decisao(pedido.getResultadoAnalise(), pedido.getMotivoDecisao(), pedido.getDecididoPor(),
                pedido.getDataDecisao());
        AdminPedidoResponse dadosPedido = AdminPedidoResponse.de(pedido);

        return new AnaliseRiscoResponse(dadosPedido, registrados, sinais, historico, decisao);
    }

    // Análises já decididas. Sem filtro, traz aprovadas e recusadas.
    @Transactional(readOnly = true)
    public List<HistoricoAnaliseResponse> historico(ResultadoAnalise resultado) {
        List<Pedido> pedidos = resultado == null
                ? pedidoRepository.findByResultadoAnaliseIsNotNullOrderByDataDecisaoDesc()
                : pedidoRepository.findByResultadoAnaliseOrderByDataDecisaoDesc(resultado);
        return pedidos.stream().map(HistoricoAnaliseResponse::de).toList();
    }

    private AnaliseRiscoResponse.HistoricoCliente historicoDa(Cliente cliente) {
        Long id = cliente.getId();
        long pagos = contar(id, StatusPedido.PAGO);
        long recusados = contar(id, StatusPedido.RECUSADO);
        long expirados = contar(id, StatusPedido.EXPIRADO);
        long cancelados = contar(id, StatusPedido.CANCELADO);
        return new AnaliseRiscoResponse.HistoricoCliente(
                cliente.getUsuario().getDataCriacao(), pagos, recusados, expirados, cancelados);
    }

    private long contar(Long clienteId, StatusPedido status) {
        return pedidoRepository.countByClienteIdAndStatusIn(clienteId, List.of(status));
    }
}
