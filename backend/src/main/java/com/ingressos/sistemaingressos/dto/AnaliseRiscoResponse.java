package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.enums.ResultadoAnalise;

import java.time.LocalDateTime;
import java.util.List;

// Tela de detalhes da análise: o pedido, os sinais, o histórico da cliente e a decisão (se já houve).
// sinaisRegistrados é false em pedidos avaliados antes de os sinais serem salvos.
public record AnaliseRiscoResponse(
        AdminPedidoResponse pedido,
        boolean sinaisRegistrados,
        List<SinalRisco> sinais,
        HistoricoCliente historico,
        Decisao decisao) {

    public record HistoricoCliente(LocalDateTime contaCriadaEm, long pagos, long recusados, long expirados,
                                   long cancelados) {}

    public record Decisao(ResultadoAnalise resultado, String motivo, String decididoPor, LocalDateTime data) {}
}
