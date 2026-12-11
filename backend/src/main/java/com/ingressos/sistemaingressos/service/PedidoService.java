package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.AdminPedidoResponse;
import com.ingressos.sistemaingressos.dto.PedidoRequest;
import com.ingressos.sistemaingressos.dto.PedidoResponse;
import com.ingressos.sistemaingressos.dto.ResultadoRisco;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.*;
import com.ingressos.sistemaingressos.model.enums.ResultadoAnalise;
import com.ingressos.sistemaingressos.model.enums.StatusEvento;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.repository.IngressoRepository;
import com.ingressos.sistemaingressos.repository.PedidoRepository;
import com.ingressos.sistemaingressos.repository.SetorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private static final List<StatusPedido> STATUS_QUE_SEGURAM_INGRESSO =
            List.of(StatusPedido.AGUARDANDO_PAGAMENTO, StatusPedido.EM_ANALISE, StatusPedido.PAGO);

    private final SetorService setorService;
    private final SetorRepository setorRepository;
    private final PedidoRepository pedidoRepository;
    private final IngressoRepository ingressoRepository;
    private final UsuarioLogadoService usuarioLogadoService;
    private final AntifraudeService antifraudeService;

    @Value("${pedido.expiracao-minutos:15}")
    private int expiracaoMinutos;

    // ===== Parte 3: criação do pedido =====

    @Transactional
    public PedidoResponse criar(PedidoRequest req) {
        Cliente cliente = usuarioLogadoService.clienteAtual();
        Setor setor = setorService.buscar(req.setorId());      // 404 se não existe
        Evento evento = setor.getEvento();
        int qtd = req.quantidade();
        LocalDateTime agora = LocalDateTime.now();

        // 1. RN03
        if (evento.getStatus() != StatusEvento.ATIVO
                || !evento.getDataHora().isAfter(agora.plusHours(2))) {
            throw new NegocioException("Vendas encerradas para este evento");
        }

        // 2. RN13 (idade na DATA DO EVENTO)
        int idadeMinima = evento.getClassificacaoEtaria().getIdadeMinima();
        int idade = Period.between(cliente.getDataNascimento(),
                evento.getDataHora().toLocalDate()).getYears();
        if (idade < idadeMinima) {
            throw new NegocioException("Evento para maiores de " + idadeMinima + " anos");
        }

        // 3. RN02
        long jaTem = ingressoRepository.contarDoClienteNoEvento(
                cliente.getId(), evento.getId(), STATUS_QUE_SEGURAM_INGRESSO);
        if (jaTem + qtd > 4) {
            throw new NegocioException(
                    "Limite de 4 ingressos por pessoa neste evento atingido");
        }

        // 4. RN01 + RN08
        if (setorRepository.reservar(setor.getId(), qtd) == 0) {
            throw new NegocioException("Setor esgotado", HttpStatus.CONFLICT);
        }

        // 5. pedido
        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setStatus(StatusPedido.AGUARDANDO_PAGAMENTO);
        pedido.setDataCriacao(agora);
        pedido.setDataExpiracao(agora.plusMinutes(expiracaoMinutos));
        pedido.setValorTotal(setor.getPreco().multiply(BigDecimal.valueOf(qtd))); // 7
        pedido = pedidoRepository.save(pedido);

        // 6. ingressos
        List<Ingresso> ingressos = new ArrayList<>();
        for (int i = 0; i < qtd; i++) {
            Ingresso ing = new Ingresso();
            ing.setPedido(pedido);
            ing.setSetor(setor);
            ing.setValorPago(setor.getPreco());
            ing.setCodigo(UUID.fromString(UUID.randomUUID().toString()));
            ingressos.add(ingressoRepository.save(ing));
        }
        pedido.getIngressos().addAll(ingressos);
        return PedidoResponse.de(pedido, ingressos);
    }

    // ===== Parte 4: ciclo do pedido =====

    // RN04: cancelamento só até 48 horas antes do evento.
    private static final long HORAS_MINIMAS_CANCELAMENTO = 48;

    // RN11: a cliente só vê e mexe nos próprios pedidos.
    private Pedido buscarDaClienteLogada(Long pedidoId) {
        Pedido pedido = buscar(pedidoId);
        Long clienteId = usuarioLogadoService.clienteAtual().getId();
        if (!pedido.getCliente().getId().equals(clienteId)) {
            throw new NegocioException("Sem permissão", HttpStatus.FORBIDDEN);
        }
        return pedido;
    }

    private Pedido buscar(Long pedidoId) {
        return pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new NegocioException("Pedido não encontrado", HttpStatus.NOT_FOUND));
    }

    // Devolve ao setor os lugares do pedido (RECUSADO, CANCELADO, REEMBOLSADO, EXPIRADO).
    private void liberarIngressos(Pedido pedido) {
        List<Ingresso> ingressos = pedido.getIngressos();
        if (!ingressos.isEmpty()) {
            setorRepository.liberar(ingressos.getFirst().getSetor().getId(), ingressos.size());
        }
    }

    private static NegocioException transicaoInvalida() {
        return new NegocioException("Transição inválida");
    }

    private static LocalDateTime dataDoEvento(Pedido pedido) {
        return pedido.getIngressos().getFirst().getSetor().getEvento().getDataHora();
    }

    private static PedidoResponse resposta(Pedido pedido) {
        return PedidoResponse.de(pedido, pedido.getIngressos());
    }

    // GET /me/pedidos: do mais recente para o mais antigo.
    @Transactional(readOnly = true)
    public List<PedidoResponse> meusPedidos() {
        Long clienteId = usuarioLogadoService.clienteAtual().getId();
        return doCliente(clienteId);
    }

    // Usado pela assistente (Parte 5) e pelo GET /me/pedidos.
    @Transactional(readOnly = true)
    public List<PedidoResponse> doCliente(Long clienteId) {
        return pedidoRepository.findByClienteIdOrderByDataCriacaoDesc(clienteId).stream()
                .map(PedidoService::resposta)
                .toList();
    }

    // POST /pedidos/{id}/pagar: pagamento simulado + antifraude (RN09).
    @Transactional
    public PedidoResponse pagarPedido(Long pedidoId) {
        Pedido pedido = buscarDaClienteLogada(pedidoId);

        if (pedido.getStatus() != StatusPedido.AGUARDANDO_PAGAMENTO) {
            throw transicaoInvalida();
        }
        // RN12: o scheduler marca como EXPIRADO; aqui só não deixa pagar.
        if (!pedido.getDataExpiracao().isAfter(LocalDateTime.now())) {
            throw new NegocioException("Pedido expirado não pode ser pago");
        }

        ResultadoRisco resultado = antifraudeService.avaliar(pedido);

        pedido.setScoreRisco(resultado.score());
        pedido.setOrigemRisco(resultado.origem());
        pedido.setSinaisRisco(SinaisRisco.de(resultado.dados()));
        pedido.setDataPagamento(LocalDateTime.now());
        pedido.setStatus(resultado.altoRisco() ? StatusPedido.EM_ANALISE : StatusPedido.PAGO);

        return resposta(pedidoRepository.save(pedido));
    }

    // POST /pedidos/{id}/cancelar: RN04 e RN05.
    @Transactional
    public PedidoResponse cancelarPedido(Long pedidoId) {
        Pedido pedido = buscarDaClienteLogada(pedidoId);
        LocalDateTime agora = LocalDateTime.now();

        switch (pedido.getStatus()) {
            case AGUARDANDO_PAGAMENTO -> pedido.setStatus(StatusPedido.CANCELADO);
            case PAGO -> {
                if (!dataDoEvento(pedido).isAfter(agora.plusHours(HORAS_MINIMAS_CANCELAMENTO))) {
                    throw new NegocioException("Cancelamento permitido só até 48h antes do evento");
                }
                pedido.setStatus(StatusPedido.REEMBOLSADO);
                pedido.setValorReembolsado(pedido.getValorTotal());
                pedido.setDataReembolso(agora);
            }
            default -> throw transicaoInvalida();
        }

        pedido.setDataCancelamento(agora);
        liberarIngressos(pedido);
        return resposta(pedidoRepository.save(pedido));
    }

    // GET /admin/pedidos?status=EM_ANALISE: do maior score para o menor.
    @Transactional(readOnly = true)
    public List<AdminPedidoResponse> listarPorStatus(StatusPedido status) {
        return pedidoRepository.findByStatusOrderByScoreRiscoDescDataCriacaoAsc(status).stream()
                .map(AdminPedidoResponse::de)
                .toList();
    }

    @Transactional
    public AdminPedidoResponse aprovarPedido(Long pedidoId, String motivo) {
        Pedido pedido = buscar(pedidoId);
        if (pedido.getStatus() != StatusPedido.EM_ANALISE) {
            throw transicaoInvalida();
        }
        pedido.setStatus(StatusPedido.PAGO);
        registrarDecisao(pedido, ResultadoAnalise.APROVADO, motivo);
        return AdminPedidoResponse.de(pedidoRepository.save(pedido));
    }

    @Transactional
    public AdminPedidoResponse recusarPedido(Long pedidoId, String motivo) {
        Pedido pedido = buscar(pedidoId);
        if (pedido.getStatus() != StatusPedido.EM_ANALISE) {
            throw transicaoInvalida();
        }
        pedido.setStatus(StatusPedido.RECUSADO);
        pedido.setDataCancelamento(LocalDateTime.now());
        registrarDecisao(pedido, ResultadoAnalise.RECUSADO, motivo);
        liberarIngressos(pedido);
        return AdminPedidoResponse.de(pedidoRepository.save(pedido));
    }

    // Guarda quem decidiu, quando e por quê (o motivo é opcional)
    private void registrarDecisao(Pedido pedido, ResultadoAnalise resultado, String motivo) {
        String emailAdmin = usuarioLogadoService.usuarioAtual().getEmail();
        String motivoLimpo = (motivo == null || motivo.isBlank()) ? null : motivo.trim();
        pedido.setResultadoAnalise(resultado);
        pedido.setDecididoPor(emailAdmin);
        pedido.setDataDecisao(LocalDateTime.now());
        pedido.setMotivoDecisao(motivoLimpo);
    }

    // RN12: chamado pelo ExpiracaoScheduler. Devolve quantos pedidos expiraram.
    @Transactional
    public int expirarVencidos() {
        List<Pedido> vencidos = pedidoRepository.findByStatusAndDataExpiracaoBefore(
                StatusPedido.AGUARDANDO_PAGAMENTO, LocalDateTime.now());
        for (Pedido pedido : vencidos) {
            pedido.setStatus(StatusPedido.EXPIRADO);
            liberarIngressos(pedido);
        }
        pedidoRepository.saveAll(vencidos);
        return vencidos.size();
    }
}
