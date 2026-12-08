package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.enums.Perfil;

import java.time.LocalDate;

public record MeResponse(
        Long id,
        String nome,
        String email,
        Perfil perfil,
        String cpf,
        LocalDate dataNascimento
) {
}