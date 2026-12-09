package com.ingressos.sistemaingressos.fluxo;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import com.ingressos.sistemaingressos.model.enums.StatusEvento;
import com.ingressos.sistemaingressos.repository.EventoRepository;
import com.ingressos.sistemaingressos.repository.SetorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

// Base dos testes de fluxo: sobe a API inteira com H2 e chama os endpoints
// como o front chamaria, com o token no header.
// A FastAPI do antifraude aponta para uma porta fechada: o score sai sempre
// pelas regras de pontos, para o resultado não depender do Python estar rodando.
@SpringBootTest(properties = {
        "antifraude.url=http://localhost:1",
        "antifraude.timeout-ms=300",
        "pedido.expiracao-verificacao-ms=3600000"
})
@AutoConfigureMockMvc
abstract class TesteDeFluxo {

    private static final AtomicLong SEQUENCIA = new AtomicLong(System.nanoTime() % 1_000_000_000L);

    // E-mail de cada cliente criada, pelo token (usado no teste de concorrência).
    protected final Map<String, String> emailDoToken = new java.util.concurrent.ConcurrentHashMap<>();

    @Autowired protected MockMvc mvc;
    @Autowired protected ObjectMapper json;
    @Autowired protected EventoRepository eventoRepository;
    @Autowired protected SetorRepository setorRepository;

    // ---------- Usuárias ----------

    protected String novaCliente(LocalDate nascimento) throws Exception {
        long n = SEQUENCIA.incrementAndGet();
        String email = "cliente" + n + "@teste.com";
        String cpf = String.format("%011d", n % 100_000_000_000L);
        mvc.perform(post("/auth/registrar").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of(
                        "nome", "Cliente " + n, "email", email, "senha", "senha1234",
                        "cpf", cpf, "dataNascimento", nascimento.toString()))));
        String token = login(email, "senha1234");
        emailDoToken.put(token, email);
        return token;
    }

    protected String novaCliente() throws Exception {
        return novaCliente(LocalDate.of(1995, 3, 10));
    }

    protected String login(String email, String senha) throws Exception {
        String corpo = mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", email, "senha", senha))))
                .andReturn().getResponse().getContentAsString();
        return json.readTree(corpo).get("token").asText();
    }

    protected String admin() throws Exception {
        return login("admin@ingressos.com", "admin1234");
    }

    protected String portaria() throws Exception {
        return login("portaria@ingressos.com", "portaria1234");
    }

    // ---------- Eventos ----------

    protected Setor novoSetor(LocalDateTime dataEvento, ClassificacaoEtaria classificacao, int capacidade) {
        Evento evento = new Evento();
        evento.setNome("Evento de teste " + SEQUENCIA.incrementAndGet());
        evento.setDataHora(dataEvento);
        evento.setLocal("Local de teste");
        evento.setClassificacaoEtaria(classificacao);
        evento.setStatus(StatusEvento.ATIVO);
        evento = eventoRepository.save(evento);

        Setor setor = new Setor();
        setor.setEvento(evento);
        setor.setNome("Pista");
        setor.setCapacidade(capacidade);
        setor.setDisponivel(capacidade);
        setor.setPreco(new BigDecimal("100.00"));
        return setorRepository.save(setor);
    }

    protected Setor novoSetor(int capacidade) {
        return novoSetor(LocalDateTime.now().plusDays(10), ClassificacaoEtaria.LIVRE, capacidade);
    }

    protected int disponivel(Setor setor) {
        return setorRepository.findById(setor.getId()).orElseThrow().getDisponivel();
    }

    // ---------- Chamadas ----------

    protected ResultActions chamar(MockHttpServletRequestBuilder req, String token) throws Exception {
        if (token != null) {
            req.header("Authorization", "Bearer " + token);
        }
        return mvc.perform(req);
    }

    protected ResultActions comprar(String token, Setor setor, int quantidade) throws Exception {
        return chamar(post("/pedidos").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("setorId", setor.getId(), "quantidade", quantidade))), token);
    }

    protected JsonNode corpo(ResultActions resultado) throws Exception {
        return json.readTree(resultado.andReturn().getResponse().getContentAsString());
    }

    protected long comprarOk(String token, Setor setor, int quantidade) throws Exception {
        return corpo(comprar(token, setor, quantidade)).get("id").asLong();
    }

    protected ResultActions pagar(String token, long pedidoId) throws Exception {
        return chamar(post("/pedidos/" + pedidoId + "/pagar"), token);
    }

    protected ResultActions cancelar(String token, long pedidoId) throws Exception {
        return chamar(post("/pedidos/" + pedidoId + "/cancelar"), token);
    }

    protected ResultActions meusPedidos(String token) throws Exception {
        return chamar(get("/me/pedidos"), token);
    }
}
