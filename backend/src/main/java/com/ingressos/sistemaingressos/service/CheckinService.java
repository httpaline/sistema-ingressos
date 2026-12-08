package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.Ingresso;
import com.ingressos.sistemaingressos.repository.IngressoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class CheckinService {

    private final IngressoRepository ingressoRepository;

    public CheckinService(IngressoRepository ingressoRepository) {
        this.ingressoRepository = ingressoRepository;
    }

    public String realizarCheckin(UUID codigo) {

        Ingresso ingresso = ingressoRepository.findByCodigo(codigo)
                .orElseThrow(() -> new NegocioException("Ingresso não encontrado", HttpStatus.NOT_FOUND));

        if (ingresso.getDataUso() != null) {
            throw new NegocioException("Ingresso já utilizado");
        }

        ingresso.setDataUso(LocalDateTime.now());

        return "OK";
    }
}