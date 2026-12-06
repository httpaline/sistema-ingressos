package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.SetorRequest;
import com.ingressos.sistemaingressos.dto.SetorResponse;
import com.ingressos.sistemaingressos.service.SetorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/setores")
@RequiredArgsConstructor
public class SetorController {

    private final SetorService setorService;

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SetorResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody SetorRequest request) {
        return ResponseEntity.ok(setorService.atualizar(id, request));
    }
}
