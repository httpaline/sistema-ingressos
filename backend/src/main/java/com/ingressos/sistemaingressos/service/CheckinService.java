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

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

// Portaria em dois passos: consultar (só olha) e confirmar a entrada (marca o ingresso).
@Service
public class CheckinService {

    private static final DateTimeFormatter DIA = DateTimeFormatter.ofPattern("dd/MM");
    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm");

    // Evento que vai até de madrugada: a entrada ainda vale até as 6h do dia seguinte
    private static final int HORA_LIMITE_MADRUGADA = 6;

    private final IngressoRepository ingressoRepository;

    public CheckinService(IngressoRepository ingressoRepository) {
        this.ingressoRepository = ingressoRepository;
    }

    // Mostra se o ingresso pode entrar agora, sem marcar nada
    @Transactional(readOnly = true)
    public CheckinResponse consultar(String codigoTexto) {
        Ingresso ingresso = buscar(codigoTexto);
        String problema = problema(ingresso);
        if (problema != null) {
            return resposta(ingresso, mensagem(ingresso, problema), problema, false);
        }
        return resposta(ingresso, "Ingresso válido", "PODE_ENTRAR", true);
    }

    // RN07: um ingresso não pode ser usado mais de uma vez; e só no dia do evento
    @Transactional
    public CheckinResponse realizarCheckin(String codigoTexto) {
        Ingresso ingresso = buscar(codigoTexto);
        String problema = problema(ingresso);
        if (problema != null) {
            HttpStatus status = "JA_UTILIZADO".equals(problema) ? HttpStatus.CONFLICT : HttpStatus.UNPROCESSABLE_ENTITY;
            throw new NegocioException(mensagem(ingresso, problema), status);
        }

        ingresso.setDataUso(LocalDateTime.now());
        ingressoRepository.save(ingresso);
        return resposta(ingresso, "Entrada liberada", "ENTRADA_LIBERADA", false);
    }

    private String problema(Ingresso ingresso) {
        if (ingresso.getDataUso() != null) {
            return "JA_UTILIZADO";
        }
        if (ingresso.getPedido().getStatus() != StatusPedido.PAGO) {
            return "NAO_PAGO";
        }
        if (!noDiaDoEvento(ingresso.getSetor().getEvento().getDataHora(), LocalDateTime.now())) {
            return "FORA_DA_DATA";
        }
        return null;
    }

    static boolean noDiaDoEvento(LocalDateTime dataEvento, LocalDateTime agora) {
        LocalDate dia = dataEvento.toLocalDate();
        LocalDate hoje = agora.toLocalDate();
        return hoje.equals(dia)
                || (hoje.equals(dia.plusDays(1)) && agora.getHour() < HORA_LIMITE_MADRUGADA);
    }

    private String mensagem(Ingresso ingresso, String problema) {
        LocalDateTime dataEvento = ingresso.getSetor().getEvento().getDataHora();
        return switch (problema) {
            case "JA_UTILIZADO" -> "Ingresso já utilizado em "
                    + ingresso.getDataUso().format(DIA) + " às " + ingresso.getDataUso().format(HORA);
            case "NAO_PAGO" -> "Ingresso de pedido não pago";
            default -> dataEvento.isAfter(LocalDateTime.now())
                    ? "Este ingresso é para " + dataEvento.format(DIA) + " às " + dataEvento.format(HORA)
                            + ". A entrada só pode ser marcada no dia do evento"
                    : "Este evento já aconteceu em " + dataEvento.format(DIA);
        };
    }

    private Ingresso buscar(String codigoTexto) {
        return ingressoRepository.findByCodigo(converter(codigoTexto))
                .orElseThrow(() -> new NegocioException("Ingresso não encontrado", HttpStatus.NOT_FOUND));
    }

    private CheckinResponse resposta(Ingresso ingresso, String mensagem, String situacao, boolean podeEntrar) {
        Evento evento = ingresso.getSetor().getEvento();
        return new CheckinResponse(
                ingresso.getCodigo().toString(), mensagem,
                evento.getNome(), ingresso.getSetor().getNome(),
                evento.getClassificacaoEtaria(), ingresso.getDataUso(),
                evento.getDataHora(), situacao, podeEntrar);
    }

    private static UUID converter(String codigoTexto) {
        try {
            return UUID.fromString(codigoTexto.trim());
        } catch (IllegalArgumentException e) {
            throw new NegocioException("Ingresso não encontrado", HttpStatus.NOT_FOUND);
        }
    }
}
