package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.enums.OrigemRisco;

// score vai de 0 a 100. Se altoRisco for true, o pedido fica EM_ANALISE.
public record ResultadoRisco(int score, OrigemRisco origem, boolean altoRisco) {
}
