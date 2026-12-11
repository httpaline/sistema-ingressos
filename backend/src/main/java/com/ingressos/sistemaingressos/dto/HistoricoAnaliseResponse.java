package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.enums.OrigemRisco;
import com.ingressos.sistemaingressos.model.enums.ResultadoAnalise;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Uma linha do histórico de análises. statusAtual pode mudar depois (ex.: aprovado e depois reembolsado).
public record HistoricoAnaliseResponse(
        Long pedidoId, String evento, String cliente, String email, BigDecimal valorTotal,
        Integer scoreRisco, OrigemRisco origemRisco,
        ResultadoAnalise resultado, StatusPedido statusAtual,
        String decididoPor, LocalDateTime dataDecisao, String motivo) {

    public static HistoricoAnaliseResponse de(Pedido p) {
        String evento = p.getIngressos().isEmpty() ? "—"
                : p.getIngressos().getFirst().getSetor().getEvento().getNome();
        return new HistoricoAnaliseResponse(
                p.getId(), evento, p.getCliente().getNome(), p.getCliente().getUsuario().getEmail(), p.getValorTotal(),
                p.getScoreRisco(), p.getOrigemRisco(),
                p.getResultadoAnalise(), p.getStatus(),
                p.getDecididoPor(), p.getDataDecisao(), p.getMotivoDecisao());
    }
}
