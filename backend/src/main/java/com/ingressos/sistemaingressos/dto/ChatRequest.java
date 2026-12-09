package com.ingressos.sistemaingressos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChatRequest(
        @NotBlank(message = "A mensagem é obrigatória")
        @Size(max = 1000, message = "A mensagem pode ter no máximo 1000 caracteres")
        String mensagem
) {
}
