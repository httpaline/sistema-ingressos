package com.ingressos.sistemaingressos.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record RegistroRequest(

        @NotBlank(message = "é obrigatório")
        String nome,

        @NotBlank(message = "é obrigatório")
        @Email(message = "deve ser um e-mail válido")
        String email,

        @NotBlank(message = "é obrigatória")
        @Size(min = 8, message = "deve ter no mínimo 8 caracteres")
        String senha,

        @NotBlank(message = "é obrigatório")
        @Pattern(regexp = "\\d{11}", message = "deve ter 11 números")
        String cpf,

        @NotNull(message = "é obrigatória")
        @Past(message = "deve estar no passado")
        LocalDate dataNascimento
) {
}