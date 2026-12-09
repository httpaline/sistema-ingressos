package com.ingressos.sistemaingressos.exception;

import org.springframework.http.HttpStatus;

public class CadastroDuplicadoException extends NegocioException{

    public CadastroDuplicadoException(String mensagem) {
        super(mensagem, HttpStatus.CONFLICT);
    }

}
