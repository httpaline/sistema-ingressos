package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.Ingresso;
import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoResponse(
        Long id, StatusPedido status, EventoResumo evento, SetorResumo setor,
        int quantidade, BigDecimal valorTotal,
        LocalDateTime dataCriacao, LocalDateTime dataExpiracao,
        LocalDateTime dataPagamento, LocalDateTime dataCancelamento,
        BigDecimal valorReembolsado, LocalDateTime dataReembolso,
        List<IngressoResumo> ingressos) {

    public record EventoResumo(Long id, String nome, LocalDateTime dataHora) {}
    public record SetorResumo(Long id, String nome) {}
    public record IngressoResumo(String codigo, BigDecimal valorPago, boolean usado) {}

    public static PedidoResponse de(Pedido p, List<Ingresso> ingressos) {
        Setor setor = ingressos.get(0).getSetor();
        Evento ev = setor.getEvento();
        return new PedidoResponse(
                p.getId(), p.getStatus(),
                new EventoResumo(ev.getId(), ev.getNome(), ev.getDataHora()),
                new SetorResumo(setor.getId(), setor.getNome()),
                ingressos.size(), p.getValorTotal(),
                p.getDataCriacao(), p.getDataExpiracao(), p.getDataPagamento(),
                p.getDataCancelamento(), p.getValorReembolsado(), p.getDataReembolso(),
                ingressos.stream()
                        .map(i -> new IngressoResumo(i.getCodigo().toString(), i.getValorPago(), i.getDataUso() != null))
                        .toList());
    }
}
