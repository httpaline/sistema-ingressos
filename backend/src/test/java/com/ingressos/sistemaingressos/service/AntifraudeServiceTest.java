package com.ingressos.sistemaingressos.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ingressos.sistemaingressos.dto.DadosRisco;
import com.ingressos.sistemaingressos.dto.RespostaModelo;
import com.ingressos.sistemaingressos.dto.ResultadoRisco;
import com.ingressos.sistemaingressos.model.*;
import com.ingressos.sistemaingressos.model.enums.OrigemRisco;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.repository.PedidoRepository;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.ResourceAccessException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AntifraudeServiceTest {

    private final PedidoRepository pedidoRepository = mock(PedidoRepository.class);
    private final ModeloAntifraudeClient modeloClient = mock(ModeloAntifraudeClient.class);
    private final AntifraudeService service = new AntifraudeService(pedidoRepository, modeloClient);

    @Test
    void usaOModeloQuandoAApiResponde() {
        when(modeloClient.avaliar(any())).thenReturn(new RespostaModelo(0.83, true));

        ResultadoRisco risco = service.avaliar(pedido(4, 30, new BigDecimal("720.00")));

        assertThat(risco.score()).isEqualTo(83);
        assertThat(risco.origem()).isEqualTo(OrigemRisco.MODELO);
        assertThat(risco.altoRisco()).isTrue();
    }

    @Test
    void usaAsRegrasQuandoAApiEstaFora() {
        when(modeloClient.avaliar(any())).thenThrow(new ResourceAccessException("fora do ar"));

        // conta de 30 minutos (+30) e 4 ingressos (+20) = 50 pontos
        ResultadoRisco risco = service.avaliar(pedido(4, 30, new BigDecimal("720.00")));

        assertThat(risco.score()).isEqualTo(50);
        assertThat(risco.origem()).isEqualTo(OrigemRisco.REGRAS);
        assertThat(risco.altoRisco()).isTrue();
    }

    @Test
    void regrasDaoBaixoRiscoParaPedidoNormal() {
        when(modeloClient.avaliar(any())).thenThrow(new ResourceAccessException("fora do ar"));

        ResultadoRisco risco = service.avaliar(pedido(2, 60 * 24 * 200, new BigDecimal("180.00")));

        assertThat(risco.score()).isZero();
        assertThat(risco.altoRisco()).isFalse();
    }

    @Test
    void calculaRazaoPelaMedianaDosPedidosPagos() {
        when(pedidoRepository.findByClienteIdAndStatus(1L, StatusPedido.PAGO))
                .thenReturn(List.of(pago(10L, "100"), pago(11L, "200"), pago(12L, "300")));
        when(pedidoRepository.countByClienteIdAndDataCriacaoAfterAndIdNot(eq(1L), any(), eq(99L))).thenReturn(2L);
        when(pedidoRepository.countByClienteIdAndStatusIn(eq(1L), anyCollection())).thenReturn(1L);

        DadosRisco dados = service.montarDados(pedido(2, 60, new BigDecimal("400.00")), LocalDateTime.now());

        assertThat(dados.razaoValor()).isEqualTo(2.0);
        assertThat(dados.primeiraCompra()).isZero();
        assertThat(dados.pedidos24h()).isEqualTo(2);
        assertThat(dados.recusadosOuExpiradosAntes()).isEqualTo(1);
        assertThat(dados.quantidade()).isEqualTo(2);
    }

    @Test
    void enviaOsNomesQueAApiPythonEspera() throws Exception {
        DadosRisco dados = new DadosRisco(30, 1, 0, 2, 100, 1, 0, 0, 48, 20);

        String json = new ObjectMapper().writeValueAsString(dados);

        assertThat(json).contains("\"idade_conta_horas\"", "\"pedidos_24h\"", "\"recusados_ou_expirados_antes\"");
    }

    private Pedido pedido(int quantidade, long minutosDeConta, BigDecimal valor) {
        Usuario usuario = new Usuario();
        usuario.setDataCriacao(LocalDateTime.now().minusMinutes(minutosDeConta));

        Cliente cliente = new Cliente();
        cliente.setId(1L);
        cliente.setUsuario(usuario);
        cliente.setDataNascimento(LocalDate.now().minusYears(25));

        Evento evento = new Evento();
        evento.setDataHora(LocalDateTime.now().plusDays(10));
        Setor setor = new Setor();
        setor.setEvento(evento);

        Pedido pedido = new Pedido();
        pedido.setId(99L);
        pedido.setCliente(cliente);
        pedido.setValorTotal(valor);
        for (int i = 0; i < quantidade; i++) {
            Ingresso ingresso = new Ingresso();
            ingresso.setSetor(setor);
            pedido.getIngressos().add(ingresso);
        }
        return pedido;
    }

    private Pedido pago(Long id, String valor) {
        Pedido pedido = new Pedido();
        pedido.setId(id);
        pedido.setValorTotal(new BigDecimal(valor));
        return pedido;
    }
}
