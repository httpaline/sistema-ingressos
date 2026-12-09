package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.CheckinResponse;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.Ingresso;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import com.ingressos.sistemaingressos.repository.IngressoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
public class CheckinService {

    private static final DateTimeFormatter DIA = DateTimeFormatter.ofPattern("dd/MM");
    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm");

    private final IngressoRepository ingressoRepository;

    public CheckinService(IngressoRepository ingressoRepository) {
        this.ingressoRepository = ingressoRepository;
    }

    // RN07: um ingresso não pode ser usado mais de uma vez.
    @Transactional
    public CheckinResponse realizarCheckin(String codigoTexto) {
        Ingresso ingresso = ingressoRepository.findByCodigo(converter(codigoTexto))
                .orElseThrow(() -> new NegocioException("Ingresso não encontrado", HttpStatus.NOT_FOUND));

        if (ingresso.getDataUso() != null) {
            LocalDateTime uso = ingresso.getDataUso();
            throw new NegocioException(
                    "Ingresso já utilizado em " + uso.format(DIA) + " às " + uso.format(HORA),
                    HttpStatus.CONFLICT);
        }

        if (ingresso.getPedido().getStatus() != StatusPedido.PAGO) {
            throw new NegocioException("Ingresso de pedido não pago");
        }

        ingresso.setDataUso(LocalDateTime.now());
        ingressoRepository.save(ingresso);

        Evento evento = ingresso.getSetor().getEvento();
        return new CheckinResponse(
                ingresso.getCodigo().toString(), "Entrada liberada",
                evento.getNome(), ingresso.getSetor().getNome(),
                evento.getClassificacaoEtaria(), ingresso.getDataUso());
    }

    private static UUID converter(String codigoTexto) {
        try {
            return UUID.fromString(codigoTexto.trim());
        } catch (IllegalArgumentException e) {
            throw new NegocioException("Ingresso não encontrado", HttpStatus.NOT_FOUND);
        }
    }
}
