package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.PedidoRequest;
import com.ingressos.sistemaingressos.dto.PedidoResponse;
import com.ingressos.sistemaingressos.model.Pedido;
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
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService pedidoService;

    @PostMapping
    @PreAuthorize("hasRole('CLIENTE')")
    public ResponseEntity<PedidoResponse> criar(@Valid @RequestBody PedidoRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pedidoService.criar(req));
    }

    @GetMapping("/teste")
    public String teste() {
        return "PedidoController funcionando!";
    }

    @GetMapping("/cliente/{clienteId}")
    public List<Pedido> listarPedidosDoCliente(@PathVariable Long clienteId) {
        return pedidoService.listarPedidosDoCliente(clienteId);
    }

    @PostMapping("/{pedidoId}/pagar")
    public Pedido pagarPedido(@PathVariable Long pedidoId) {
        return pedidoService.pagarPedido(pedidoId);
    }

    @PostMapping("/{pedidoId}/cancelar")
    public Pedido cancelarPedido(@PathVariable Long pedidoId) {
        return pedidoService.cancelarPedido(pedidoId);
    }

    @PostMapping("/{pedidoId}/aprovar")
    public Pedido aprovarPedido(@PathVariable Long pedidoId) {
        return pedidoService.aprovarPedido(pedidoId);
    }

    @PostMapping("/{pedidoId}/recusar")
    public Pedido recusarPedido(@PathVariable Long pedidoId) {
        return pedidoService.recusarPedido(pedidoId);
    }
}
