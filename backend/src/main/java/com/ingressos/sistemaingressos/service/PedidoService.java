package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.PedidoRequest;
import com.ingressos.sistemaingressos.dto.PedidoResponse;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.*;
import com.ingressos.sistemaingressos.model.enums.StatusEvento;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.repository.IngressoRepository;
import com.ingressos.sistemaingressos.repository.PedidoRepository;
import com.ingressos.sistemaingressos.repository.SetorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private static final List<StatusPedido> STATUS_QUE_SEGURAM_INGRESSO =
            List.of(StatusPedido.AGUARDANDO_PAGAMENTO, StatusPedido.EM_ANALISE, StatusPedido.PAGO);

    private final SetorService setorService;
    private final SetorRepository setorRepository;
    private final PedidoRepository pedidoRepository;
    private final IngressoRepository ingressoRepository;
    private final UsuarioLogadoService usuarioLogadoService;

    @Value("${pedido.expiracao-minutos:15}")
    private int expiracaoMinutos;

    @Transactional
    public PedidoResponse criar(PedidoRequest req) {
        Cliente cliente = usuarioLogadoService.clienteAtual();
        Setor setor = setorService.buscar(req.setorId());      // 404 se não existe
        Evento evento = setor.getEvento();
        int qtd = req.quantidade();
        LocalDateTime agora = LocalDateTime.now();

        // 1. RN03
        if (evento.getStatus() != StatusEvento.ATIVO
                || !evento.getDataHora().isAfter(agora.plusHours(2))) {
            throw new NegocioException("Vendas encerradas para este evento");
        }

        // 2. RN13 (idade na DATA DO EVENTO)
        int idadeMinima = evento.getClassificacaoEtaria().getIdadeMinima();
        int idade = Period.between(cliente.getDataNascimento(),
                evento.getDataHora().toLocalDate()).getYears();
        if (idade < idadeMinima) {
            throw new NegocioException("Evento para maiores de " + idadeMinima + " anos");
        }

        // 3. RN02
        long jaTem = ingressoRepository.contarDoClienteNoEvento(
                cliente.getId(), evento.getId(), STATUS_QUE_SEGURAM_INGRESSO);
        if (jaTem + qtd > 4) {
            throw new NegocioException(
                    "Limite de 4 ingressos por pessoa neste evento atingido");
        }

        // 4. RN01 + RN08
        if (setorRepository.reservar(setor.getId(), qtd) == 0) {
            throw new NegocioException("Setor esgotado", HttpStatus.CONFLICT);
        }

        // 5. pedido
        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setStatus(StatusPedido.AGUARDANDO_PAGAMENTO);
        pedido.setDataCriacao(agora);
        pedido.setDataExpiracao(agora.plusMinutes(expiracaoMinutos));
        pedido.setValorTotal(setor.getPreco().multiply(BigDecimal.valueOf(qtd))); // 7
        pedido = pedidoRepository.save(pedido);

        // 6. ingressos
        List<Ingresso> ingressos = new ArrayList<>();
        for (int i = 0; i < qtd; i++) {
            Ingresso ing = new Ingresso();
            ing.setPedido(pedido);
            ing.setSetor(setor);
            ing.setValorPago(setor.getPreco());
            ing.setCodigo(UUID.fromString(UUID.randomUUID().toString()));
            ingressos.add(ingressoRepository.save(ing));
        }
        return PedidoResponse.de(pedido, ingressos);
    }
}