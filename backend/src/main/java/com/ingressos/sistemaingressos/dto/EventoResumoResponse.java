package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import com.ingressos.sistemaingressos.model.enums.StatusEvento;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record EventoResumoResponse(
        Long id,
        String nome,
        LocalDateTime dataHora,
        String local,
        String tema,
        String imagem,
        ClassificacaoEtaria classificacaoEtaria,
        int idadeMinima,
        StatusEvento status,
        BigDecimal menorPreco,
        boolean esgotado,
        boolean vendasAbertas
) {}