package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.*;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.repository.ClienteRepository;
import com.ingressos.sistemaingressos.repository.IngressoRepository;
import com.ingressos.sistemaingressos.repository.PedidoRepository;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ToolContext;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AssistenteTest {

    private final EventoService eventoService = mock(EventoService.class);
    private final PedidoRepository pedidoRepository = mock(PedidoRepository.class);
    private final IngressoRepository ingressoRepository = mock(IngressoRepository.class);
    private final ClienteRepository clienteRepository = mock(ClienteRepository.class);
    private final AssistenteTools tools = new AssistenteTools(eventoService, pedidoRepository, ingressoRepository, clienteRepository);

    @Test
    void meusPedidosPedeLoginQuandoNaoTemEmail() {
        Object resposta = tools.meusPedidos(new ToolContext(Map.of()));

        assertThat(resposta).asString().contains("não está logada");
    }

    @Test
    void meusPedidosMostraOsPedidosDaCliente() {
        when(pedidoRepository.findByClienteUsuarioEmailOrderByDataCriacaoDesc("ana@email.com"))
                .thenReturn(List.of(pedidoPago()));

        Object resposta = tools.meusPedidos(new ToolContext(Map.of(AssistenteTools.EMAIL, "ana@email.com")));

        assertThat(resposta).asList().first()
                .isEqualTo(new AssistenteTools.PedidoResumo(7L, StatusPedido.PAGO, new BigDecimal("179.80"),
                        LocalDateTime.of(2026, 12, 1, 20, 0), List.of("Festival de Música")));
    }

    @Test
    void meusIngressosMostraEventoESetor() {
        Ingresso ingresso = pedidoPago().getIngressos().get(0);
        when(ingressoRepository.findByPedidoClienteUsuarioEmailAndPedidoStatus("ana@email.com", StatusPedido.PAGO))
                .thenReturn(List.of(ingresso));

        Object resposta = tools.meusIngressos(new ToolContext(Map.of(AssistenteTools.EMAIL, "ana@email.com")));

        AssistenteTools.IngressoResumo resumo = (AssistenteTools.IngressoResumo) ((List<?>) resposta).get(0);
        assertThat(resumo.evento()).isEqualTo("Festival de Música");
        assertThat(resumo.setor()).isEqualTo("Pista");
        assertThat(resumo.usado()).isFalse();
    }

    @Test
    void eventoInexistenteViraMensagemParaAIa() {
        when(eventoService.buscarPorId(99L))
                .thenThrow(new NegocioException("Evento não encontrado", HttpStatus.NOT_FOUND));

        assertThat(tools.consultarDisponibilidade(99L)).isEqualTo("Evento não encontrado");
    }

    @Test
    void groqForaDoArDevolve503() {
        ChatClient chatClient = mock(ChatClient.class);
        when(chatClient.prompt()).thenThrow(new RuntimeException("sem conexão"));
        AssistenteService service = new AssistenteService(chatClient, tools);

        assertThatThrownBy(() -> service.conversar("ana@email.com", "oi"))
                .isInstanceOf(NegocioException.class)
                .extracting(e -> ((NegocioException) e).getStatus())
                .isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
    }

    private Pedido pedidoPago() {
        Evento evento = new Evento();
        evento.setNome("Festival de Música");
        evento.setLocal("Belo Horizonte - MG");
        evento.setDataHora(LocalDateTime.of(2026, 12, 20, 21, 0));

        Setor setor = new Setor();
        setor.setNome("Pista");
        setor.setEvento(evento);

        Pedido pedido = new Pedido();
        pedido.setId(7L);
        pedido.setStatus(StatusPedido.PAGO);
        pedido.setValorTotal(new BigDecimal("179.80"));
        pedido.setDataCriacao(LocalDateTime.of(2026, 12, 1, 20, 0));
        for (int i = 0; i < 2; i++) {
            Ingresso ingresso = new Ingresso();
            ingresso.setSetor(setor);
            ingresso.setPedido(pedido);
            pedido.getIngressos().add(ingresso);
        }
        return pedido;
    }
}
