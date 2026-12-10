package com.ingressos.sistemaingressos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ChatRequest(
        @NotBlank(message = "A mensagem é obrigatória")
        @Size(max = 1000, message = "A mensagem pode ter no máximo 1000 caracteres")
        String mensagem,

        // Só para visitante: id aleatório gerado pelo navegador, para cada visitante
        // ter a sua própria memória de conversa. Logada usa o e-mail.
        @Pattern(regexp = "[A-Za-z0-9-]{8,64}", message = "Identificador de conversa inválido")
        String conversaId
) {
}
