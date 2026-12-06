package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.SetorRequest;
import com.ingressos.sistemaingressos.dto.SetorResponse;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.repository.SetorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SetorService {

    private final SetorRepository setorRepository;
    private final EventoService eventoService;

    @Transactional(readOnly = true)
    public Setor buscar(Long id) {
        return setorRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Setor não encontrado", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public SetorResponse criar(Long eventoId, SetorRequest request) {
        Evento evento = eventoService.buscarEntidade(eventoId);

        if (setorRepository.existsByEventoIdAndNomeIgnoreCase(eventoId, request.nome())) {
            throw new NegocioException(
                    "Já existe um setor " + request.nome() + " neste evento",
                    HttpStatus.CONFLICT
            );
        }

        Setor setor = new Setor();
        setor.setEvento(evento);
        setor.setNome(request.nome());
        setor.setCapacidade(request.capacidade());
        setor.setDisponivel(request.capacidade());
        setor.setPreco(request.preco());

        return toResponse(setorRepository.save(setor));
    }

    @Transactional
    public SetorResponse atualizar(Long id, SetorRequest request) {
        // Com a trava, uma compra simultânea espera esta edição terminar (e vice-versa),
        // então o "disponivel" calculado aqui não apaga uma reserva feita no meio do caminho.
        Setor setor = setorRepository.findByIdComTrava(id)
                .orElseThrow(() -> new NegocioException("Setor não encontrado", HttpStatus.NOT_FOUND));

        if (setorRepository.existsByEventoIdAndNomeIgnoreCaseAndIdNot(
                setor.getEvento().getId(), request.nome(), id)) {
            throw new NegocioException(
                    "Já existe um setor " + request.nome() + " neste evento",
                    HttpStatus.CONFLICT
            );
        }

        int vendidos = setor.getCapacidade() - setor.getDisponivel();
        if (request.capacidade() < vendidos) {
            throw new NegocioException(
                    "Capacidade menor que os ingressos já vendidos",
                    HttpStatus.UNPROCESSABLE_ENTITY
            );
        }

        setor.setNome(request.nome());
        setor.setCapacidade(request.capacidade());
        setor.setDisponivel(request.capacidade() - vendidos);
        setor.setPreco(request.preco());

        return toResponse(setorRepository.save(setor));
    }

    private SetorResponse toResponse(Setor setor) {
        return new SetorResponse(
                setor.getId(),
                setor.getEvento().getId(),
                setor.getNome(),
                setor.getCapacidade(),
                setor.getDisponivel(),
                setor.getPreco()
        );
    }
}