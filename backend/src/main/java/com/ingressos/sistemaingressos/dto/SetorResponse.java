package com.ingressos.sistemaingressos.dto;

import java.math.BigDecimal;

public record SetorResponse(
        Long id,
        Long eventoId,
        String nome,
        Integer capacidade,
        Integer disponivel,
        BigDecimal preco
) {}