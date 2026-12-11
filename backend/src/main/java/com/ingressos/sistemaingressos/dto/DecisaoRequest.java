package com.ingressos.sistemaingressos.dto;

import jakarta.validation.constraints.Size;

// Motivo opcional que a admin escreve ao aprovar ou recusar um pedido.
public record DecisaoRequest(@Size(max = 300, message = "O motivo pode ter no máximo 300 caracteres") String motivo) {
}
