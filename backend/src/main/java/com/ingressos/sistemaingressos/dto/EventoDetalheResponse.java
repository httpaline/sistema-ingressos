package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import com.ingressos.sistemaingressos.model.enums.StatusEvento;

import java.time.LocalDateTime;
import java.util.List;

public record EventoDetalheResponse(
        Long id,
        String nome,
        String descricao,
        LocalDateTime dataHora,
        String local,
        String tema,
        String imagem,
        ClassificacaoEtaria classificacaoEtaria,
        int idadeMinima,
        StatusEvento status,
        boolean vendasAbertas,
        List<SetorResumoResponse> setores
) {}
