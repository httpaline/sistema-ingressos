package com.ingressos.sistemaingressos.dto;

// Um sinal em frase simples. alerta = chama atenção. pontos só aparece quando a nota veio das regras.
public record SinalRisco(String texto, boolean alerta, Integer pontos) {
}
