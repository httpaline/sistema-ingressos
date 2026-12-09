package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import java.time.LocalDateTime;

// situacao: PODE_ENTRAR, ENTRADA_LIBERADA, JA_UTILIZADO, FORA_DA_DATA ou NAO_PAGO
public record CheckinResponse(String codigo, String mensagem, String evento, String setor,
                              ClassificacaoEtaria classificacaoEtaria, LocalDateTime dataUso,
                              LocalDateTime dataEvento, String situacao, boolean podeEntrar) {}
