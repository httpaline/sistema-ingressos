package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;

import java.time.LocalDateTime;

public record CheckinResponse(String codigo, String mensagem, String evento, String setor,
                              ClassificacaoEtaria classificacaoEtaria, LocalDateTime dataUso) {}
