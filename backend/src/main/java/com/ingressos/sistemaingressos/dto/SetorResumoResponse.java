package com.ingressos.sistemaingressos.dto;

import java.math.BigDecimal;

public record SetorResumoResponse(
        Long id,
        String nome,
        BigDecimal preco,
        Integer capacidade,
        Integer disponivel
) {}