package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.ResultadoRisco;
import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.enums.OrigemRisco;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class AntifraudeServiceTest {

    private final AntifraudeService service = new AntifraudeService();

    @Test
    void versaoProvisoriaSempreDevolveBaixoRisco() {
        ResultadoRisco risco = service.avaliar(new Pedido());

        assertThat(risco.altoRisco()).isFalse();
        assertThat(risco.score()).isZero();
        assertThat(risco.origem()).isEqualTo(OrigemRisco.REGRAS);
    }
}
