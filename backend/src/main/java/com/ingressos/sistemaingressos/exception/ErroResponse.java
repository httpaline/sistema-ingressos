package com.ingressos.sistemaingressos.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.LocalDateTime;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErroResponse(
        int status,
        String mensagem,
        LocalDateTime data,
        List<CampoErro> campos
) {
    public ErroResponse(int status, String mensagem) {
        this(status, mensagem, LocalDateTime.now(), null);
    }

    public record CampoErro(String campo, String mensagem) {}
}