package com.ingressos.sistemaingressos.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

// RN12: a cada minuto, pedidos não pagos com prazo vencido viram EXPIRADO
// e os lugares voltam para o setor. O prazo fica em pedido.expiracao-minutos.
@Slf4j
@Component
@RequiredArgsConstructor
public class ExpiracaoScheduler {

    private final PedidoService pedidoService;

    @Scheduled(fixedRateString = "${pedido.expiracao-verificacao-ms:60000}")
    public void expirarPedidos() {
        int expirados = pedidoService.expirarVencidos();
        if (expirados > 0) {
            log.info("{} pedido(s) expirado(s) e lugares devolvidos", expirados);
        }
    }
}
