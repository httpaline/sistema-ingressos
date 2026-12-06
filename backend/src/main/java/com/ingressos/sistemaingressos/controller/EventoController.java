package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.*;
import com.ingressos.sistemaingressos.service.EventoService;
import com.ingressos.sistemaingressos.service.SetorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/eventos")
@RequiredArgsConstructor
public class EventoController {

    private final EventoService eventoService;
    private final SetorService setorService;

    @GetMapping
    public ResponseEntity<List<EventoResumoResponse>> listar() {
        return ResponseEntity.ok(eventoService.listarDisponiveis());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventoDetalheResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(eventoService.buscarPorId(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EventoDetalheResponse> criar(@Valid @RequestBody EventoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(eventoService.criar(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EventoDetalheResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody EventoRequest request) {
        return ResponseEntity.ok(eventoService.atualizar(id, request));
    }

    @PatchMapping("/{id}/cancelar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EventoDetalheResponse> cancelar(@PathVariable Long id) {
        return ResponseEntity.ok(eventoService.cancelar(id));
    }

    @PostMapping("/{id}/setores")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SetorResponse> criarSetor(
            @PathVariable Long id,
            @Valid @RequestBody SetorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(setorService.criar(id, request));
    }
}
