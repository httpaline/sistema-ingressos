package com.ingressos.sistemaingressos.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class NegocioException extends RuntimeException {
    private final HttpStatus status;

    public NegocioException(String mensagem, HttpStatus status) {
        super(mensagem);
        this.status = status;
    }

    public NegocioException(String mensagem) {
        this(mensagem, HttpStatus.UNPROCESSABLE_ENTITY);
    }

}