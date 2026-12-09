package com.ingressos.sistemaingressos.service;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

// A entrada só vale no dia do evento (e até as 6h da manhã seguinte)
class CheckinServiceTest {

    private static final LocalDateTime SHOW = LocalDateTime.of(2026, 12, 21, 21, 0);

    @Test
    void valeNoDiaDoEvento() {
        assertThat(CheckinService.noDiaDoEvento(SHOW, SHOW.withHour(8))).isTrue();
        assertThat(CheckinService.noDiaDoEvento(SHOW, SHOW.withHour(23))).isTrue();
    }

    @Test
    void valeNaMadrugadaSeguinte() {
        assertThat(CheckinService.noDiaDoEvento(SHOW, SHOW.plusDays(1).withHour(2))).isTrue();
        assertThat(CheckinService.noDiaDoEvento(SHOW, SHOW.plusDays(1).withHour(6))).isFalse();
    }

    @Test
    void naoValeAntesNemDepois() {
        assertThat(CheckinService.noDiaDoEvento(SHOW, SHOW.minusDays(1))).isFalse();
        assertThat(CheckinService.noDiaDoEvento(SHOW, SHOW.plusDays(2))).isFalse();
    }
}
