package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.AdminPedidoResponse;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.service.PedidoService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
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

    @GetMapping
    public List<AdminPedidoResponse> listar(@RequestParam(defaultValue = "EM_ANALISE") StatusPedido status) {
        return pedidoService.listarPorStatus(status);
    }

    @PostMapping("/{pedidoId}/aprovar")
    public AdminPedidoResponse aprovar(@PathVariable Long pedidoId) {
        return pedidoService.aprovarPedido(pedidoId);
    }

    @PostMapping("/{pedidoId}/recusar")
    public AdminPedidoResponse recusar(@PathVariable Long pedidoId) {
        return pedidoService.recusarPedido(pedidoId);
    }
}
