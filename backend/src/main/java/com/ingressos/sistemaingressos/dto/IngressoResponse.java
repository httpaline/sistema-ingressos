package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record IngressoResponse(java.util.UUID codigo, EventoInfo evento, String setor, BigDecimal valorPago,
                               boolean usado, LocalDateTime dataUso, String aviso, String qrCodeUrl) {

    public record EventoInfo(Long id, String nome, LocalDateTime dataHora,
                             String local, ClassificacaoEtaria classificacaoEtaria) {}
}