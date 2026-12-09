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

@Slf4j
@Service
@RequiredArgsConstructor
public class AssistenteService {

    private static final DateTimeFormatter FORMATO_HOJE = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final ChatClient chatClient;
    private final AssistenteTools tools;

    // email null = visitante sem login. Cada usuária tem a sua própria memória de conversa.
    public String conversar(String email, String mensagem) {
        String conversaId = email != null ? email : "visitante";
        Map<String, Object> contexto = new HashMap<>();
        contexto.put(AssistenteTools.EMAIL, email);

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
