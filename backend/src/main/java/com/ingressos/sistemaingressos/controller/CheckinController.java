package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.dto.CheckinResponse;
import com.ingressos.sistemaingressos.service.CheckinService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/checkin")
public class CheckinController {

    private final CheckinService checkinService;

    public CheckinController(CheckinService checkinService) {
        this.checkinService = checkinService;
    }

    // Passo 1: a portaria vê se o ingresso pode entrar (não marca nada)
    @GetMapping("/{codigo}")
    @PreAuthorize("hasAnyRole('PORTARIA', 'ADMIN')")
    public CheckinResponse consultar(@PathVariable String codigo) {
        return checkinService.consultar(codigo);
    }

    // Passo 2: confirma e marca a entrada (só no dia do evento)
    @PostMapping("/{codigo}")
    @PreAuthorize("hasAnyRole('PORTARIA', 'ADMIN')")
    public CheckinResponse realizarCheckin(@PathVariable String codigo) {
        return checkinService.realizarCheckin(codigo);
    }
}
