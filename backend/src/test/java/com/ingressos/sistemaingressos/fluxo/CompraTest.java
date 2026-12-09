package com.ingressos.sistemaingressos.fluxo;

import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Regras da compra (Parte 3): RN01, RN02, RN03 e RN13.
class CompraTest extends TesteDeFluxo {

    @Test
    void compraReservaOsLugaresEGeraUmCodigoPorIngresso() throws Exception {
        Setor setor = novoSetor(10);

        comprar(novaCliente(), setor, 3)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("AGUARDANDO_PAGAMENTO"))
                .andExpect(jsonPath("$.ingressos.length()").value(3))
                .andExpect(jsonPath("$.valorTotal").value(300.0));

        org.assertj.core.api.Assertions.assertThat(disponivel(setor)).isEqualTo(7);
    }

    @Test
    void recusaOQuintoIngressoNoMesmoEvento() throws Exception {
        Setor setor = novoSetor(10);
        String cliente = novaCliente();

        comprar(cliente, setor, 4).andExpect(status().isCreated());
        comprar(cliente, setor, 1)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Limite de 4 ingressos por pessoa neste evento atingido"));
    }

    @Test
    void recusaCompraComMenosDeDuasHorasParaOEvento() throws Exception {
        Setor setor = novoSetor(LocalDateTime.now().plusMinutes(90), ClassificacaoEtaria.LIVRE, 10);

        comprar(novaCliente(), setor, 1)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Vendas encerradas para este evento"));
    }

    @Test
    void quemFaz18AnosNoDiaDoEventoPodeComprar() throws Exception {
        LocalDateTime dataEvento = LocalDateTime.now().plusDays(10);
        Setor setor = novoSetor(dataEvento, ClassificacaoEtaria.DEZOITO, 10);

        comprar(novaCliente(dataEvento.toLocalDate().minusYears(18)), setor, 1)
                .andExpect(status().isCreated());
    }

    @Test
    void quemFaz18AnosUmDiaDepoisDoEventoNaoPodeComprar() throws Exception {
        LocalDateTime dataEvento = LocalDateTime.now().plusDays(10);
        Setor setor = novoSetor(dataEvento, ClassificacaoEtaria.DEZOITO, 10);

        comprar(novaCliente(dataEvento.toLocalDate().minusYears(18).plusDays(1)), setor, 1)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Evento para maiores de 18 anos"));
    }

    @Test
    void recusaSetorEsgotado() throws Exception {
        Setor setor = novoSetor(1);

        comprar(novaCliente(), setor, 1).andExpect(status().isCreated());
        comprar(novaCliente(), setor, 1)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.mensagem").value("Setor esgotado"));
    }
}
