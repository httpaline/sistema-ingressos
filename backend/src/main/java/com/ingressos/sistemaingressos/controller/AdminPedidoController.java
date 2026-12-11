package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.AdminPedidoResponse;
import com.ingressos.sistemaingressos.dto.AnaliseRiscoResponse;
import com.ingressos.sistemaingressos.dto.DecisaoRequest;
import com.ingressos.sistemaingressos.dto.HistoricoAnaliseResponse;
import com.ingressos.sistemaingressos.model.enums.ResultadoAnalise;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.service.AnaliseRiscoService;
import com.ingressos.sistemaingressos.service.PedidoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/admin/pedidos")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminPedidoController {

    private final PedidoService pedidoService;
    private final AnaliseRiscoService analiseRiscoService;

    @GetMapping
    public List<AdminPedidoResponse> listar(@RequestParam(defaultValue = "EM_ANALISE") StatusPedido status) {
        return pedidoService.listarPorStatus(status);
    }

    // Histórico de análises já decididas. resultado é opcional: APROVADO ou RECUSADO
    @GetMapping("/analisados")
    public List<HistoricoAnaliseResponse> analisados(@RequestParam(required = false) ResultadoAnalise resultado) {
        return analiseRiscoService.historico(resultado);
    }

    // Detalhes para a análise: sinais de risco, histórico da cliente e decisão
    @GetMapping("/{pedidoId}/risco")
    public AnaliseRiscoResponse risco(@PathVariable Long pedidoId) {
        return analiseRiscoService.detalhar(pedidoId);
    }

    // O corpo com o motivo é opcional
    @PostMapping("/{pedidoId}/aprovar")
    public AdminPedidoResponse aprovar(@PathVariable Long pedidoId,
                                       @Valid @RequestBody(required = false) DecisaoRequest decisao) {
        return pedidoService.aprovarPedido(pedidoId, motivoDe(decisao));
    }

    @PostMapping("/{pedidoId}/recusar")
    public AdminPedidoResponse recusar(@PathVariable Long pedidoId,
                                       @Valid @RequestBody(required = false) DecisaoRequest decisao) {
        return pedidoService.recusarPedido(pedidoId, motivoDe(decisao));
    }

    private static String motivoDe(DecisaoRequest decisao) {
        return decisao == null ? null : decisao.motivo();
    }
}
