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

    @PostMapping("/{codigo}")
    @PreAuthorize("hasAnyRole('PORTARIA', 'ADMIN')")
    public CheckinResponse realizarCheckin(@PathVariable String codigo) {
        return checkinService.realizarCheckin(codigo);
    }
}
