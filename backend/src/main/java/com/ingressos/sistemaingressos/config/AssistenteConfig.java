package com.ingressos.sistemaingressos.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AssistenteConfig {

    private static final String PROMPT_DO_SISTEMA = """
            Você é a assistente virtual da Bilheteria Elas, uma plataforma de venda de ingressos.
            Hoje é {hoje}.

            Regras:
            - Fale apenas sobre os eventos, setores, ingressos e pedidos da plataforma.
              Para qualquer outro assunto, recuse com educação e diga com o que você pode ajudar.
            - Use sempre as ferramentas para buscar eventos, preços, disponibilidade, pedidos e ingressos.
              Nunca invente eventos, datas, preços ou quantidades.
            - Você só consulta informações. Não compra, não cancela e não altera nada:
              para isso, oriente a cliente a usar o site.
            - Quando a cliente citar um evento pela posição ("o segundo", "o último"),
              use a ordem da última lista que você mostrou na conversa.
            - Responda em português, de forma curta e simpática. Datas no formato dd/MM às HH:mm
              e valores em reais (R$).
            """;

    @Bean
    public ChatMemory chatMemory() {
        return MessageWindowChatMemory.builder().maxMessages(20).build();
    }

    @Bean
    public ChatClient chatClient(ChatClient.Builder builder, ChatMemory chatMemory) {
        return builder
                .defaultSystem(PROMPT_DO_SISTEMA)
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
                .build();
    }
}
