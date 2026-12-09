package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.EventoResumoResponse;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.Cliente;
import com.ingressos.sistemaingressos.model.Ingresso;
import com.ingressos.sistemaingressos.model.Pedido;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.repository.ClienteRepository;
import com.ingressos.sistemaingressos.repository.IngressoRepository;
import com.ingressos.sistemaingressos.repository.PedidoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.model.ToolContext;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

// Ferramentas que a IA pode chamar. Todas só leem dados.
@Component
@RequiredArgsConstructor
public class AssistenteTools {

    public static final String EMAIL = "email";

    private final EventoService eventoService;
    private final PedidoRepository pedidoRepository;
    private final IngressoRepository ingressoRepository;
    private final ClienteRepository clienteRepository;

    public record PedidoResumo(Long id, StatusPedido status, BigDecimal valorTotal,
                               LocalDateTime dataCriacao, List<String> eventos) {
    }

    // Sem o código do ingresso: ele é a "chave" da entrada e só aparece no QR code do site
    public record IngressoResumo(String evento, LocalDateTime dataHora,
                                 String local, String setor, boolean usado) {
    }

    @Tool(description = "Lista os eventos com venda disponível, em ordem de data, com o menor preço de cada um")
    public List<EventoResumoResponse> listarEventos(ToolContext contexto) {
        // Cliente logada só vê eventos compatíveis com a idade dela
        String email = email(contexto);
        LocalDate dataNascimento = email == null ? null
                : clienteRepository.findByUsuarioEmail(email)
                        .map(Cliente::getDataNascimento)
                        .orElse(null);
        return eventoService.listarDisponiveis(dataNascimento);
    }

    @Tool(description = "Mostra os detalhes de um evento: descrição, setores, preços e ingressos disponíveis")
    public Object consultarDisponibilidade(@ToolParam(description = "id do evento") Long eventoId) {
        try {
            return eventoService.buscarPorId(eventoId);
        } catch (NegocioException e) {
            return "Evento não encontrado";
        }
    }

    @Tool(description = "Lista os pedidos da cliente logada, do mais recente para o mais antigo")
    public Object meusPedidos(ToolContext contexto) {
        String email = email(contexto);
        if (email == null) {
            return "A cliente não está logada. Peça para ela entrar na conta.";
        }
        return pedidoRepository.findByClienteUsuarioEmailOrderByDataCriacaoDesc(email).stream()
                .map(this::resumo)
                .toList();
    }

    @Tool(description = "Lista os ingressos pagos da cliente logada, com evento, data, local, setor e se já foi usado")
    public Object meusIngressos(ToolContext contexto) {
        String email = email(contexto);
        if (email == null) {
            return "A cliente não está logada. Peça para ela entrar na conta.";
        }
        return ingressoRepository.findByPedidoClienteUsuarioEmailAndPedidoStatus(email, StatusPedido.PAGO).stream()
                .map(this::resumo)
                .toList();
    }

    private String email(ToolContext contexto) {
        return contexto == null ? null : (String) contexto.getContext().get(EMAIL);
    }

    private PedidoResumo resumo(Pedido pedido) {
        List<String> eventos = pedido.getIngressos().stream()
                .map(i -> i.getSetor().getEvento().getNome())
                .distinct()
                .toList();
        return new PedidoResumo(pedido.getId(), pedido.getStatus(), pedido.getValorTotal(),
                pedido.getDataCriacao(), eventos);
    }

    private IngressoResumo resumo(Ingresso ingresso) {
        var setor = ingresso.getSetor();
        var evento = setor.getEvento();
        return new IngressoResumo(evento.getNome(), evento.getDataHora(),
                evento.getLocal(), setor.getNome(), ingresso.getDataUso() != null);
    }
}
