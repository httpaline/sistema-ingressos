package com.ingressos.sistemaingressos.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

// Liga as tarefas agendadas (@Scheduled), como a expiração de pedidos.
@Configuration
@EnableScheduling
public class AgendamentoConfig {
}
