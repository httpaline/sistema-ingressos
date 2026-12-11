package com.ingressos.sistemaingressos.fluxo;

import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.repository.PedidoRepository;
import com.ingressos.sistemaingressos.service.PedidoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Ciclo do pedido (Parte 4): pagar, analisar, cancelar, reembolsar, expirar e check-in.
class CicloPedidoTest extends TesteDeFluxo {

    @Autowired private PedidoRepository pedidoRepository;
    @Autowired private PedidoService pedidoService;

    @Test
    void pagamentoDeBaixoRiscoFicaPago() throws Exception {
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, novoSetor(10), 1);

        pagar(cliente, pedido)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAGO"));

        meusPedidos(cliente).andExpect(jsonPath("$[0].id").value(pedido));
    }

    @Test
    void pagarDuasVezesEhTransicaoInvalida() throws Exception {
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, novoSetor(10), 1);
        pagar(cliente, pedido);

        pagar(cliente, pedido)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Transição inválida"));
    }

    @Test
    void compraSuspeitaFicaEmAnaliseEOAdminAprova() throws Exception {
        // Conta criada agora (+30) e 4 ingressos (+20) = 50: alto risco.
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, novoSetor(10), 4);

        pagar(cliente, pedido).andExpect(jsonPath("$.status").value("EM_ANALISE"));

        String admin = admin();
        chamar(get("/admin/pedidos?status=EM_ANALISE"), admin)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + pedido + ")].origemRisco").value("REGRAS"));

        chamar(post("/admin/pedidos/" + pedido + "/aprovar"), admin)
                .andExpect(jsonPath("$.status").value("PAGO"));
        chamar(post("/admin/pedidos/" + pedido + "/aprovar"), admin)
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void adminRecusaEOsLugaresVoltam() throws Exception {
        Setor setor = novoSetor(10);
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, setor, 4);
        pagar(cliente, pedido);

        chamar(post("/admin/pedidos/" + pedido + "/recusar"), admin())
                .andExpect(jsonPath("$.status").value("RECUSADO"));

        assertThat(disponivel(setor)).isEqualTo(10);
    }

    @Test
    void adminVeOsMotivosDaNotaNaTelaDeAnalise() throws Exception {
        // Conta criada agora (+30) e 4 ingressos (+20) = 50: vai para análise pelas regras
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, novoSetor(10), 4);
        pagar(cliente, pedido);

        chamar(get("/admin/pedidos/" + pedido + "/risco"), admin())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pedido.scoreRisco").value(50))
                .andExpect(jsonPath("$.sinaisRegistrados").value(true))
                .andExpect(jsonPath("$.sinais[0].alerta").value(true))
                .andExpect(jsonPath("$.sinais[0].pontos").value(30))
                .andExpect(jsonPath("$.sinais[1].texto").value("Comprou o máximo permitido: 4 ingressos"))
                .andExpect(jsonPath("$.historico.pagos").value(0))
                .andExpect(jsonPath("$.decisao").doesNotExist());
    }

    @Test
    void recusaGuardaOMotivoEQuemDecidiu() throws Exception {
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, novoSetor(10), 4);
        pagar(cliente, pedido);
        String admin = admin();

        chamar(post("/admin/pedidos/" + pedido + "/recusar").contentType(MediaType.APPLICATION_JSON)
                .content("{\"motivo\":\"Cambista: conta nova comprando o máximo\"}"), admin)
                .andExpect(jsonPath("$.status").value("RECUSADO"));

        chamar(get("/admin/pedidos/" + pedido + "/risco"), admin)
                .andExpect(jsonPath("$.decisao.motivo").value("Cambista: conta nova comprando o máximo"))
                .andExpect(jsonPath("$.decisao.decididoPor").value("admin@ingressos.com"));
    }

    @Test
    void historicoGuardaADecisaoMesmoSeOPedidoMudarDepois() throws Exception {
        String admin = admin();
        // Pedido aprovado em análise e depois reembolsado (evento daqui a 10 dias)
        String clienteA = novaCliente();
        long aprovado = comprarOk(clienteA, novoSetor(10), 4);
        pagar(clienteA, aprovado);
        chamar(post("/admin/pedidos/" + aprovado + "/aprovar"), admin);
        cancelar(clienteA, aprovado).andExpect(jsonPath("$.status").value("REEMBOLSADO"));
        // Pedido recusado, com motivo
        String clienteB = novaCliente();
        long recusado = comprarOk(clienteB, novoSetor(10), 4);
        pagar(clienteB, recusado);
        chamar(post("/admin/pedidos/" + recusado + "/recusar").contentType(MediaType.APPLICATION_JSON)
                .content("{\"motivo\":\"Cambista\"}"), admin);

        chamar(get("/admin/pedidos/analisados"), admin)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].pedidoId").value(recusado))
                .andExpect(jsonPath("$[0].motivo").value("Cambista"))
                .andExpect(jsonPath("$[?(@.pedidoId == " + aprovado + ")].resultado").value("APROVADO"))
                .andExpect(jsonPath("$[?(@.pedidoId == " + aprovado + ")].statusAtual").value("REEMBOLSADO"));

        chamar(get("/admin/pedidos/analisados?resultado=RECUSADO"), admin)
                .andExpect(jsonPath("$[?(@.pedidoId == " + aprovado + ")]").isEmpty())
                .andExpect(jsonPath("$[?(@.pedidoId == " + recusado + ")]").isNotEmpty());
    }

    @Test
    void clienteNaoVeATelaDeAnalise() throws Exception {
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, novoSetor(10), 4);
        pagar(cliente, pedido);

        chamar(get("/admin/pedidos/" + pedido + "/risco"), cliente)
                .andExpect(status().isForbidden());
    }

    @Test
    void cancelarAntesDePagarDevolveOsLugares() throws Exception {
        Setor setor = novoSetor(10);
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, setor, 2);

        cancelar(cliente, pedido).andExpect(jsonPath("$.status").value("CANCELADO"));
        assertThat(disponivel(setor)).isEqualTo(10);
    }

    @Test
    void cancelarCompraPagaComMaisDe48hGeraReembolso() throws Exception {
        Setor setor = novoSetor(10);
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, setor, 2);
        pagar(cliente, pedido);

        cancelar(cliente, pedido)
                .andExpect(jsonPath("$.status").value("REEMBOLSADO"))
                .andExpect(jsonPath("$.valorReembolsado").value(200.0));
        assertThat(disponivel(setor)).isEqualTo(10);
    }

    @Test
    void cancelarCompraPagaComMenosDe48hEhRecusado() throws Exception {
        Setor setor = novoSetor(LocalDateTime.now().plusHours(24), ClassificacaoEtaria.LIVRE, 10);
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, setor, 1);
        pagar(cliente, pedido);

        cancelar(cliente, pedido)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Cancelamento permitido só até 48h antes do evento"));
    }

    @Test
    void pedidoNaoPagoExpiraEOsLugaresVoltam() throws Exception {
        Setor setor = novoSetor(10);
        long pedidoId = comprarOk(novaCliente(), setor, 3);

        // Simula os 15 minutos passando.
        Pedido pedido = pedidoRepository.findById(pedidoId).orElseThrow();
        pedido.setDataExpiracao(LocalDateTime.now().minusMinutes(1));
        pedidoRepository.save(pedido);

        pedidoService.expirarVencidos();

        assertThat(pedidoRepository.findById(pedidoId).orElseThrow().getStatus()).isEqualTo(StatusPedido.EXPIRADO);
        assertThat(disponivel(setor)).isEqualTo(10);
    }

    @Test
    void pedidoExpiradoNaoPodeSerPago() throws Exception {
        String cliente = novaCliente();
        long pedidoId = comprarOk(cliente, novoSetor(10), 1);
        Pedido pedido = pedidoRepository.findById(pedidoId).orElseThrow();
        pedido.setDataExpiracao(LocalDateTime.now().minusMinutes(1));
        pedidoRepository.save(pedido);

        pagar(cliente, pedidoId)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Pedido expirado não pode ser pago"));
    }

    // Compra e paga um ingresso; depois o evento "chega" para hoje, como na porta do show
    private String ingressoDeEventoHoje() throws Exception {
        String cliente = novaCliente();
        Setor setor = novoSetor(10);
        long pedido = comprarOk(cliente, setor, 1);
        String codigo = corpo(pagar(cliente, pedido)).get("ingressos").get(0).get("codigo").asText();
        var evento = eventoRepository.findById(setor.getEvento().getId()).orElseThrow();
        evento.setDataHora(LocalDateTime.now());
        eventoRepository.save(evento);
        return codigo;
    }

    @Test
    void consultaMostraSeOIngressoPodeEntrarSemMarcar() throws Exception {
        String codigo = ingressoDeEventoHoje();
        String portaria = portaria();

        chamar(get("/checkin/" + codigo), portaria)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.podeEntrar").value(true))
                .andExpect(jsonPath("$.situacao").value("PODE_ENTRAR"));
        // Consultar não gasta o ingresso
        chamar(post("/checkin/" + codigo), portaria)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mensagem").value("Entrada liberada"));
    }

    @Test
    void ingressoForaDaDataNaoEntra() throws Exception {
        String cliente = novaCliente();
        long pedido = comprarOk(cliente, novoSetor(10), 1);
        String codigo = corpo(pagar(cliente, pedido)).get("ingressos").get(0).get("codigo").asText();
        String portaria = portaria();

        chamar(get("/checkin/" + codigo), portaria)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.podeEntrar").value(false))
                .andExpect(jsonPath("$.situacao").value("FORA_DA_DATA"));
        chamar(post("/checkin/" + codigo), portaria)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value(org.hamcrest.Matchers.containsString("só pode ser marcada no dia do evento")));
    }

    @Test
    void checkinRepetidoEhRecusado() throws Exception {
        String codigo = ingressoDeEventoHoje();
        String portaria = portaria();

        chamar(post("/checkin/" + codigo), portaria)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mensagem").value("Entrada liberada"));
        chamar(post("/checkin/" + codigo), portaria)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.mensagem").value(org.hamcrest.Matchers.startsWith("Ingresso já utilizado em")));
    }

    @Test
    void checkinDeIngressoNaoPagoEhRecusado() throws Exception {
        String codigo = corpo(comprar(novaCliente(), novoSetor(10), 1)).get("ingressos").get(0).get("codigo").asText();

        chamar(post("/checkin/" + codigo), portaria())
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.mensagem").value("Ingresso de pedido não pago"));
    }

    @Test
    void checkinDeCodigoInexistenteDa404() throws Exception {
        chamar(post("/checkin/nao-existe"), portaria())
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.mensagem").value("Ingresso não encontrado"));
    }
}
