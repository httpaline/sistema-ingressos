package com.ingressos.sistemaingressos.fluxo;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Segurança: 401 sem token, 403 sem permissão, 409 cadastro repetido e RN11.
class SegurancaTest extends TesteDeFluxo {

    @Test
    void semTokenRecebe401() throws Exception {
        chamar(get("/me/pedidos"), null).andExpect(status().isUnauthorized());
    }

    @Test
    void clienteEmRotaDeAdminRecebe403() throws Exception {
        String cliente = novaCliente();
        // Corpo válido: assim o 403 vem da permissão, não da validação do formulário.
        String evento = json.writeValueAsString(Map.of("nome", "Show", "dataHora",
                java.time.LocalDateTime.now().plusDays(5).withNano(0).toString(),
                "local", "Arena", "classificacaoEtaria", "LIVRE"));
        chamar(post("/eventos").contentType(MediaType.APPLICATION_JSON).content(evento), cliente)
                .andExpect(status().isForbidden());
        chamar(get("/admin/pedidos"), cliente).andExpect(status().isForbidden());
    }

    @Test
    void clienteNaoFazCheckin() throws Exception {
        chamar(post("/checkin/qualquer"), novaCliente()).andExpect(status().isForbidden());
    }

    @Test
    void visitanteConversaComACeleMasPortariaNao() throws Exception {
        String pergunta = json.writeValueAsString(Map.of("mensagem", "oi", "conversaId", "visitante-123abc"));
        // Sem chave da Groq no teste a resposta pode ser 503, mas nunca 401/403
        chamar(post("/api/chat").contentType(MediaType.APPLICATION_JSON).content(pergunta), null)
                .andExpect(r -> assertThat(r.getResponse().getStatus()).isNotIn(401, 403));
        chamar(post("/api/chat").contentType(MediaType.APPLICATION_JSON).content(pergunta), portaria())
                .andExpect(status().isForbidden());
    }

    @Test
    void conversaIdInvalidoRecebe400() throws Exception {
        String pergunta = json.writeValueAsString(Map.of("mensagem", "oi", "conversaId", "x"));
        chamar(post("/api/chat").contentType(MediaType.APPLICATION_JSON).content(pergunta), null)
                .andExpect(status().isBadRequest());
    }

    @Test
    void cpfRepetidoRecebe409() throws Exception {
        Map<String, String> dados = Map.of("nome", "Maria", "email", "maria.cpf@teste.com",
                "senha", "senha1234", "cpf", "99988877766", "dataNascimento", "1995-03-10");
        mvc.perform(post("/auth/registrar").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(dados))).andExpect(status().isCreated());

        Map<String, String> outra = Map.of("nome", "Joana", "email", "joana.cpf@teste.com",
                "senha", "senha1234", "cpf", "99988877766", "dataNascimento", "1995-03-10");
        mvc.perform(post("/auth/registrar").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(outra)))
                .andExpect(status().isConflict());
    }

    @Test
    void clienteNaoMexeNoPedidoDeOutra() throws Exception {
        long pedido = comprarOk(novaCliente(), novoSetor(10), 1);
        String outra = novaCliente();

        pagar(outra, pedido).andExpect(status().isForbidden()).andExpect(jsonPath("$.mensagem").value("Sem permissão"));
        cancelar(outra, pedido).andExpect(status().isForbidden());
        meusPedidos(outra).andExpect(jsonPath("$.length()").value(0));
    }
}
