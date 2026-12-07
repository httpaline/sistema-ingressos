package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.DadosRisco;
import com.ingressos.sistemaingressos.dto.RespostaModelo;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

// Chama a API Python do antifraude. Se ela demorar ou cair, lança exceção.
@Component
public class ModeloAntifraudeClient {

    private final RestClient restClient;

    public ModeloAntifraudeClient(@Value("${antifraude.url}") String url,
                                  @Value("${antifraude.timeout-ms}") int timeoutMs) {
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(timeoutMs);
        fabrica.setReadTimeout(timeoutMs);
        this.restClient = RestClient.builder().baseUrl(url).requestFactory(fabrica).build();
    }

    public RespostaModelo avaliar(DadosRisco dados) {
        return restClient.post()
                .uri("/avaliar")
                .body(dados)
                .retrieve()
                .body(RespostaModelo.class);
    }
}
