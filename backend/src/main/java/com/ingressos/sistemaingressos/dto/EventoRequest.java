package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public record EventoRequest(
        @NotBlank(message = "O nome é obrigatório")
        String nome,

        String descricao,

        @NotNull(message = "A data do evento é obrigatória")
        @Future(message = "A data do evento deve ser no futuro")
        LocalDateTime dataHora,

        @NotBlank(message = "O local é obrigatório")
        String local,

        @NotNull(message = "A classificação etária é obrigatória")
        ClassificacaoEtaria classificacaoEtaria,

        // Opcionais: ilustração escolhida ou foto enviada
        @Pattern(regexp = "riso|teatro|palco|festa|noite", message = "Ilustração inválida")
        String tema,

        @Size(max = 1_500_000, message = "A imagem é grande demais")
        String imagem
) {
    public EventoRequest(String nome, String descricao, LocalDateTime dataHora,
                         String local, ClassificacaoEtaria classificacaoEtaria) {
        this(nome, descricao, dataHora, local, classificacaoEtaria, null, null);
    }
}
