package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.IngressoResponse;
import com.ingressos.sistemaingressos.service.IngressoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class IngressoController {

    private final IngressoService ingressoService;

    @GetMapping("/me/ingressos")
    @PreAuthorize("hasRole('CLIENTE')")
    public List<IngressoResponse> meus() {
        return ingressoService.meus();
    }

    @GetMapping("/ingressos/{codigo}/qrcode")
    @PreAuthorize("hasRole('CLIENTE')")
    public ResponseEntity<byte[]> qrcode(@PathVariable String codigo) {
        byte[] png = ingressoService.gerarQrCode(codigo);
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .body(png);
    }
}
