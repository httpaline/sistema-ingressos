package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.Ingresso;
import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoRequest(
        @NotNull(message = "O setor é obrigatório") Long setorId,
        @NotNull @Min(value = 1, message = "A quantidade deve ser entre 1 e 4")
        @Max(value = 4, message = "A quantidade deve ser entre 1 e 4") Integer quantidade) {}

