package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.exception.NegocioException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AssistenteService {

    private static final DateTimeFormatter FORMATO_HOJE = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final ChatClient chatClient;
    private final AssistenteTools tools;

    // Atalho sem id de visitante
    public String conversar(String email, String mensagem) {
        return conversar(email, null, mensagem);
    }

    // email null = visitante sem login. Cada pessoa tem a sua própria memória de conversa:
    // a logada pelo e-mail e o visitante pelo id da aba. Sem id, o visitante fica sem memória
    // (um id novo a cada pergunta), para nunca misturar a conversa de dois visitantes.
    public String conversar(String email, String conversaVisitante, String mensagem) {
        String conversaId = email != null ? email
                : "visitante:" + (conversaVisitante != null ? conversaVisitante : UUID.randomUUID());
        Map<String, Object> contexto = new HashMap<>();
        // O Spring AI não aceita valor nulo no contexto e, com o contexto vazio, nem entrega
        // o ToolContext às ferramentas. Então vai sempre a conversa, e o e-mail só se houver
        // (as ferramentas leem a falta do e-mail como "não está logada").
        contexto.put("conversa", conversaId);
        if (email != null) {
            contexto.put(AssistenteTools.EMAIL, email);
        }

        try {
            return chatClient.prompt()
                    .system(s -> s.param("hoje", LocalDateTime.now().format(FORMATO_HOJE)))
                    .user(mensagem)
                    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversaId))
                    .tools(tools)
                    .toolContext(contexto)
                    .call()
                    .content();
        } catch (RuntimeException e) {
            // 429 = limite de tokens por minuto da Groq, mesmo depois das novas tentativas
            if (String.valueOf(e.getMessage()).contains("429")) {
                log.warn("Groq no limite de uso por minuto");
                throw new NegocioException("Muitas perguntas seguidas. Espere alguns segundos e pergunte de novo",
                        HttpStatus.TOO_MANY_REQUESTS);
            }
            log.error("Erro ao falar com a Groq", e);
            throw new NegocioException("A assistente está indisponível no momento. Tente de novo em instantes",
                    HttpStatus.SERVICE_UNAVAILABLE);
        }
    }
}
