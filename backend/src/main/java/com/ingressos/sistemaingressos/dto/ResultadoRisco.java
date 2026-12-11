package com.ingressos.sistemaingressos.dto;

import com.ingressos.sistemaingressos.model.enums.OrigemRisco;

// score vai de 0 a 100. Se altoRisco for true, o pedido fica EM_ANALISE.
// dados são as informações usadas na avaliação (ficam salvas no pedido).
public record ResultadoRisco(int score, OrigemRisco origem, boolean altoRisco, DadosRisco dados) {
}
