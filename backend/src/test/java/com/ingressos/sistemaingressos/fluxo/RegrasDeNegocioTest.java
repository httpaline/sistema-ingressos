package com.ingressos.sistemaingressos.fluxo;

import com.fasterxml.jackson.databind.JsonNode;
import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import com.ingressos.sistemaingressos.model.enums.StatusEvento;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Regras de negócio (RN01 a RN13) pelos casos de borda que a vitrine não mostra.
class RegrasDeNegocioTest extends TesteDeFluxo {

    // ---------- RN01: não vender além da capacidade ----------

    @Test
    void rn01VendeExatamenteOQueSobraENemUmAMais() throws Exception {
        Setor setor = novoSetor(5);

        comprar(novaCliente(), setor, 3).andExpect(status().isCreated());
        comprar(novaCliente(), setor, 3).andExpect(status().isConflict());
        comprar(novaCliente(), setor, 2).andExpect(status().isCreated());

        assertThat(disponivel(setor)).isZero();
    }

    // ---------- RN02: no máximo 4 por pessoa em cada evento ----------

    @Test
    void rn02LimiteSomaPedidosDiferentesDoMesmoEvento() throws Exception {
        Setor setor = novoSetor(20);
        String cliente = novaCliente();

        comprar(cliente, setor, 2).andExpect(status().isCreated());
        comprar(cliente, setor, 2).andExpect(status().isCreated());
        comprar(cliente, setor, 1)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Limite de 4 ingressos por pessoa neste evento atingido"));
    }

    @Test
    void rn02LimiteSomaSetoresDiferentesDoMesmoEvento() throws Exception {
        Setor pista = novoSetor(20);
        Setor camarote = outroSetorNoMesmoEvento(pista, "Camarote");
        String cliente = novaCliente();

        comprar(cliente, pista, 3).andExpect(status().isCreated());
        comprar(cliente, camarote, 2).andExpect(status().isUnprocessableEntity());
        comprar(cliente, camarote, 1).andExpect(status().isCreated());
    }

    @Test
    void rn02LimiteValeSeparadoParaCadaEvento() throws Exception {
        String cliente = novaCliente();

        comprar(cliente, novoSetor(10), 4).andExpect(status().isCreated());
        comprar(cliente, novoSetor(10), 4).andExpect(status().isCreated());
    }

    @Test
    void rn02PedidoCanceladoLiberaOLimite() throws Exception {
        Setor setor = novoSetor(10);
        String cliente = novaCliente();

        long pedido = comprarOk(cliente, setor, 4);
        cancelar(cliente, pedido).andExpect(status().isOk());

        comprar(cliente, setor, 4).andExpect(status().isCreated());
    }

    @Test
    void rn02OutraPessoaNaoEhAfetadaPeloLimiteDeQuemJaComprou() throws Exception {
        Setor setor = novoSetor(10);

        comprar(novaCliente(), setor, 4).andExpect(status().isCreated());
        comprar(novaCliente(), setor, 4).andExpect(status().isCreated());
    }

    @Test
    void quantidadeForaDe1a4EhRecusadaNaValidacao() throws Exception {
        Setor setor = novoSetor(10);
        String cliente = novaCliente();

        comprar(cliente, setor, 0)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[*].mensagem", hasItem("A quantidade deve ser entre 1 e 4")));
        comprar(cliente, setor, 5)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[*].mensagem", hasItem("A quantidade deve ser entre 1 e 4")));
        assertThat(disponivel(setor)).isEqualTo(10);
    }

    // ---------- RN03: vendas encerram 2h antes ----------

    @Test
    void rn03VendeQuandoFaltamMaisDeDuasHoras() throws Exception {
        Setor setor = novoSetor(LocalDateTime.now().plusHours(3), ClassificacaoEtaria.LIVRE, 10);

        comprar(novaCliente(), setor, 1).andExpect(status().isCreated());
    }

    @Test
    void rn03NaoVendeEventoQueJaPassou() throws Exception {
        Setor setor = novoSetor(LocalDateTime.now().minusDays(1), ClassificacaoEtaria.LIVRE, 10);

        comprar(novaCliente(), setor, 1)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Vendas encerradas para este evento"));
    }

    @Test
    void naoVendeEventoCancelado() throws Exception {
        Setor setor = novoSetor(10);
        Evento evento = eventoRepository.findById(setor.getEvento().getId()).orElseThrow();
        evento.setStatus(StatusEvento.CANCELADO);
        eventoRepository.save(evento);

        comprar(novaCliente(), setor, 1)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Vendas encerradas para este evento"));
        assertThat(disponivel(setor)).isEqualTo(10);
    }

    @Test
    void eventoCanceladoSaiDaVitrine() throws Exception {
        String admin = admin();
        Setor setor = novoSetor(10);
        long eventoId = setor.getEvento().getId();

        chamar(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                .patch("/eventos/" + eventoId + "/cancelar"), admin)
                .andExpect(status().is2xxSuccessful());

        JsonNode vitrine = corpo(chamar(get("/eventos"), null));
        for (JsonNode evento : vitrine) {
            assertThat(evento.get("id").asLong()).isNotEqualTo(eventoId);
        }
    }

    // ---------- RN04 e RN05: cancelamento e reembolso ----------

    @Test
    void rn05ReembolsoEhOValorTotalPago() throws Exception {
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, novoSetor(10), 3);
        pagar(cliente, pedido).andExpect(status().isOk());

        cancelar(cliente, pedido)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REEMBOLSADO"))
                .andExpect(jsonPath("$.valorReembolsado").value(300.0));
    }

    @Test
    void rn04PedidoNaoPagoPodeSerCanceladoMesmoPertoDoEvento() throws Exception {
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, novoSetor(LocalDateTime.now().plusHours(5), ClassificacaoEtaria.LIVRE, 10), 1);

        cancelar(cliente, pedido)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELADO"));
    }

    @Test
    void pedidoCanceladoNaoPodeSerCanceladoDeNovo() throws Exception {
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, novoSetor(10), 1);
        cancelar(cliente, pedido).andExpect(status().isOk());

        cancelar(cliente, pedido)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Transição inválida"));
    }

    @Test
    void pedidoCanceladoNaoPodeSerPago() throws Exception {
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, novoSetor(10), 1);
        cancelar(cliente, pedido).andExpect(status().isOk());

        pagar(cliente, pedido).andExpect(status().isUnprocessableEntity());
    }

    // ---------- RN06: QR code único ----------

    @Test
    void rn06CadaIngressoTemUmCodigoDiferente() throws Exception {
        Setor setor = novoSetor(20);
        Set<String> codigos = new HashSet<>();

        for (int i = 0; i < 3; i++) {
            JsonNode pedido = corpo(comprar(novaCliente(), setor, 4));
            pedido.get("ingressos").forEach(ingresso -> codigos.add(ingresso.get("codigo").asText()));
        }

        assertThat(codigos).hasSize(12);
    }

    // ---------- RN10: cadastro único ----------

    @Test
    void rn10EmailRepetidoRecebe409() throws Exception {
        String email = "repetido" + System.nanoTime() + "@teste.com";
        registrar(email, cpfNovo()).andExpect(status().isCreated());

        registrar(email, cpfNovo())
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.mensagem").value("E-mail já cadastrado"));
    }

    @Test
    void cadastroComCpfIncompletoMostraOCampo() throws Exception {
        registrar("cpf" + System.nanoTime() + "@teste.com", "1234567890")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("cpf"))
                .andExpect(jsonPath("$.campos[0].mensagem").value("deve ter 11 números"));
    }

    @Test
    void loginComSenhaErradaRecebe401() throws Exception {
        String email = "senha" + System.nanoTime() + "@teste.com";
        registrar(email, cpfNovo()).andExpect(status().isCreated());

        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", email, "senha", "senhaErrada"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensagem").value("E-mail ou senha inválidos"));
    }

    // ---------- RN11: cada cliente só vê o que é seu ----------

    @Test
    void rn11ClienteNaoVeOQrCodeDeOutra() throws Exception {
        String dona = novaCliente();
        long pedido = comprarOk(dona, novoSetor(10), 1);
        String codigo = corpo(pagar(dona, pedido)).get("ingressos").get(0).get("codigo").asText();

        chamar(get("/ingressos/" + codigo + "/qrcode"), dona).andExpect(status().isOk());
        chamar(get("/ingressos/" + codigo + "/qrcode"), novaCliente()).andExpect(status().isForbidden());
    }

    @Test
    void rn11MeusIngressosSoTrazOsDaPropriaCliente() throws Exception {
        String ana = novaCliente();
        long pedido = comprarOk(ana, novoSetor(10), 2);
        pagar(ana, pedido).andExpect(status().isOk());

        chamar(get("/me/ingressos"), ana).andExpect(jsonPath("$.length()").value(2));
        chamar(get("/me/ingressos"), novaCliente()).andExpect(jsonPath("$.length()").value(0));
    }

    // ---------- RN13: idade mínima ----------

    @Test
    void rn13EventoLivreAceitaCrianca() throws Exception {
        LocalDateTime dataEvento = LocalDateTime.now().plusDays(10);
        Setor setor = novoSetor(dataEvento, ClassificacaoEtaria.LIVRE, 10);

        comprar(novaCliente(LocalDate.now().minusYears(6)), setor, 1).andExpect(status().isCreated());
    }

    @Test
    void rn13RecusaQuemNaoTemAIdadeDaClassificacao() throws Exception {
        LocalDateTime dataEvento = LocalDateTime.now().plusDays(10);
        Setor setor = novoSetor(dataEvento, ClassificacaoEtaria.DEZESSEIS, 10);

        comprar(novaCliente(dataEvento.toLocalDate().minusYears(15)), setor, 1)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Evento para maiores de 16 anos"));
        comprar(novaCliente(dataEvento.toLocalDate().minusYears(16)), setor, 1)
                .andExpect(status().isCreated());
    }

    // ---------- Cadastro de eventos pelo admin ----------

    @Test
    void adminNaoCriaEventoNoPassado() throws Exception {
        chamar(post("/eventos").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "nome", "Show antigo",
                                "dataHora", LocalDateTime.now().minusDays(1).withNano(0).toString(),
                                "local", "Arena",
                                "classificacaoEtaria", "LIVRE"))), admin())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[*].mensagem", hasItem("A data do evento deve ser no futuro")));
    }

    @Test
    void adminNaoUsaIlustracaoQueNaoExiste() throws Exception {
        chamar(post("/eventos").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "nome", "Show novo",
                                "dataHora", LocalDateTime.now().plusDays(5).withNano(0).toString(),
                                "local", "Arena",
                                "classificacaoEtaria", "LIVRE",
                                "tema", "circo"))), admin())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[*].mensagem", hasItem("Ilustração inválida")));
    }

    @Test
    void adminCriaEventoComIlustracao() throws Exception {
        chamar(post("/eventos").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "nome", "Show com tema",
                                "dataHora", LocalDateTime.now().plusDays(5).withNano(0).toString(),
                                "local", "Arena",
                                "classificacaoEtaria", "LIVRE",
                                "tema", "palco"))), admin())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tema").value("palco"));
    }

    // ---------- Ajudantes ----------

    private Setor outroSetorNoMesmoEvento(Setor base, String nome) {
        Setor setor = new Setor();
        setor.setEvento(base.getEvento());
        setor.setNome(nome);
        setor.setCapacidade(20);
        setor.setDisponivel(20);
        setor.setPreco(new java.math.BigDecimal("200.00"));
        return setorRepository.save(setor);
    }

    private static String cpfNovo() {
        return String.format("%011d", Math.abs(System.nanoTime()) % 100_000_000_000L);
    }

    private org.springframework.test.web.servlet.ResultActions registrar(String email, String cpf) throws Exception {
        return mvc.perform(post("/auth/registrar").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of(
                        "nome", "Pessoa Teste", "email", email, "senha", "senha1234",
                        "cpf", cpf, "dataNascimento", "1995-03-10"))));
    }
}
