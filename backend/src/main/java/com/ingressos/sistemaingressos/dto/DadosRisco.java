package com.ingressos.sistemaingressos.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;

// O que é enviado para a API Python (ml/api.py), com nomes em snake_case.
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record DadosRisco(
        int idadeCliente,
        double idadeContaHoras,
        int primeiraCompra,
        int quantidade,
        double valorTotal,
        double razaoValor,
        @JsonProperty("pedidos_24h") long pedidos24h,
        long recusadosOuExpiradosAntes,
        double horasAteEvento,
        int horaCompra
) {
}
