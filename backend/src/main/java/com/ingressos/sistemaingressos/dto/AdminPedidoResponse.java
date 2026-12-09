package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.Cliente;
import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.enums.OrigemRisco;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

// Pedido no formato do admin: os campos do pedido, mais cliente e risco.
public record AdminPedidoResponse(
        Long id, StatusPedido status, PedidoResponse.EventoResumo evento, PedidoResponse.SetorResumo setor,
        int quantidade, BigDecimal valorTotal,
        LocalDateTime dataCriacao, LocalDateTime dataExpiracao,
        LocalDateTime dataPagamento, LocalDateTime dataCancelamento,
        BigDecimal valorReembolsado, LocalDateTime dataReembolso,
        List<PedidoResponse.IngressoResumo> ingressos,
        ClienteResumo cliente, Integer scoreRisco, OrigemRisco origemRisco) {

    public record ClienteResumo(Long id, String nome, String email) {}

    public static AdminPedidoResponse de(Pedido p) {
        PedidoResponse base = PedidoResponse.de(p, p.getIngressos());
        Cliente c = p.getCliente();
        return new AdminPedidoResponse(
                base.id(), base.status(), base.evento(), base.setor(),
                base.quantidade(), base.valorTotal(),
                base.dataCriacao(), base.dataExpiracao(),
                base.dataPagamento(), base.dataCancelamento(),
                base.valorReembolsado(), base.dataReembolso(),
                base.ingressos(),
                new ClienteResumo(c.getId(), c.getNome(), c.getUsuario().getEmail()),
                p.getScoreRisco(), p.getOrigemRisco());
    }
}
