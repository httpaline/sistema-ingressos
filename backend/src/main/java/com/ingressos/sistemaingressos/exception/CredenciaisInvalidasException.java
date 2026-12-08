package com.ingressos.sistemaingressos.exception;

import org.springframework.http.HttpStatus;

public class CredenciaisInvalidasException extends NegocioException{

    public CredenciaisInvalidasException() {
        super("E-mail ou senha inválidos", HttpStatus.UNAUTHORIZED);
    }
}

