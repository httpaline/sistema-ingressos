package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.PedidoRequest;
import com.ingressos.sistemaingressos.dto.PedidoResponse;
import com.ingressos.sistemaingressos.service.PedidoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService pedidoService;

    @PostMapping("/pedidos")
    @PreAuthorize("hasRole('CLIENTE')")
    public ResponseEntity<PedidoResponse> criar(@Valid @RequestBody PedidoRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pedidoService.criar(req));
    }

    @GetMapping("/me/pedidos")
    @PreAuthorize("hasRole('CLIENTE')")
    public List<PedidoResponse> meusPedidos() {
        return pedidoService.meusPedidos();
    }

    @PostMapping("/pedidos/{pedidoId}/pagar")
    @PreAuthorize("hasRole('CLIENTE')")
    public PedidoResponse pagarPedido(@PathVariable Long pedidoId) {
        return pedidoService.pagarPedido(pedidoId);
    }

    @PostMapping("/pedidos/{pedidoId}/cancelar")
    @PreAuthorize("hasRole('CLIENTE')")
    public PedidoResponse cancelarPedido(@PathVariable Long pedidoId) {
        return pedidoService.cancelarPedido(pedidoId);
    }
}
