package com.ingressos.sistemaingressos.fluxo;

import com.ingressos.sistemaingressos.dto.PedidoRequest;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.service.PedidoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;

// RN08: setor com 1 lugar e 10 compras ao mesmo tempo. Só 1 pode dar certo.
class ConcorrenciaTest extends TesteDeFluxo {

    @Autowired
    private PedidoService pedidoService;

    @Test
    void dezComprasAoMesmoTempoParaUmLugarSoUmaDaCerto() throws Exception {
        Setor setor = novoSetor(1);
        int compradoras = 10;

        // Cada thread é uma cliente diferente (para a regra dos 4 ingressos não interferir).
        List<String> emails = new ArrayList<>();
        for (int i = 0; i < compradoras; i++) {
            emails.add(emailDoToken.get(novaCliente()));
        }

        ExecutorService pool = Executors.newFixedThreadPool(compradoras);
        CountDownLatch largada = new CountDownLatch(1);
        List<Future<String>> resultados = new ArrayList<>();

        for (String email : emails) {
            Callable<String> compra = () -> {
                SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                        email, null, List.of(new SimpleGrantedAuthority("ROLE_CLIENTE"))));
                largada.await();   // todas começam juntas
                try {
                    pedidoService.criar(new PedidoRequest(setor.getId(), 1));
                    return "OK";
                } catch (NegocioException e) {
                    return e.getStatus() == HttpStatus.CONFLICT ? "ESGOTADO" : e.getMessage();
                } finally {
                    SecurityContextHolder.clearContext();
                }
            };
            resultados.add(pool.submit(compra));
        }

        largada.countDown();
        List<String> respostas = new ArrayList<>();
        for (Future<String> r : resultados) {
            respostas.add(r.get());
        }
        pool.shutdown();

        assertThat(respostas).filteredOn("OK"::equals).hasSize(1);
        assertThat(respostas).filteredOn("ESGOTADO"::equals).hasSize(compradoras - 1);
        assertThat(disponivel(setor)).isZero();
    }
}
