package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.PedidoResponse;
import com.ingressos.sistemaingressos.service.CicloPedidoService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/pedidos")
@RequiredArgsConstructor
public class CicloPedidoController {

    private final CicloPedidoService service;

    @PostMapping("/{id}/pagar")
    @PreAuthorize("hasRole('CLIENTE')")
    public PedidoResponse pagar(@PathVariable Long id) {
        return service.pagar(id);
    }

    @PostMapping("/{id}/cancelar")
    @PreAuthorize("hasRole('CLIENTE')")
    public PedidoResponse cancelar(@PathVariable Long id) {
        return service.cancelar(id);
    }
}
