package com.ingressos.sistemaingressos.controller;

import com.ingressos.sistemaingressos.service.CheckinService;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/checkin")
public class CheckinController {

    private final CheckinService checkinService;

    public CheckinController(CheckinService checkinService) {
        this.checkinService = checkinService;
    }

    @PostMapping("/{codigo}")
    public String realizarCheckin(@PathVariable UUID codigo) {
        return checkinService.realizarCheckin(codigo);
    }
}