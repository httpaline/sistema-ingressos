package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.EventoDetalheResponse;
import com.ingressos.sistemaingressos.dto.EventoRequest;
import com.ingressos.sistemaingressos.dto.EventoResumoResponse;
import com.ingressos.sistemaingressos.dto.SetorResumoResponse;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.model.enums.StatusEvento;
import com.ingressos.sistemaingressos.repository.EventoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EventoService {

    private final EventoRepository eventoRepository;

    @Transactional(readOnly = true)
    public List<EventoResumoResponse> listarDisponiveis() {
        return eventoRepository
                .findByStatusAndDataHoraAfterOrderByDataHoraAsc(StatusEvento.ATIVO, LocalDateTime.now())
                .stream()
                .map(this::toResumoResponse)
                .sorted(DISPONIVEIS_PRIMEIRO)
                .toList();
    }

    // Encerrados (RN03) e esgotados vão para o fim; dentro de cada grupo continua por data
    private static final Comparator<EventoResumoResponse> DISPONIVEIS_PRIMEIRO =
            Comparator.comparing(e -> e.esgotado() || !e.vendasAbertas());

    // Lista só os eventos que a pessoa tem idade para ver (RN13: idade na DATA DO EVENTO).
    // Sem data de nascimento (visitante, admin, portaria), mostra tudo.
    @Transactional(readOnly = true)
    public List<EventoResumoResponse> listarDisponiveis(LocalDate dataNascimento) {
        if (dataNascimento == null) {
            return listarDisponiveis();
        }
        return eventoRepository
                .findByStatusAndDataHoraAfterOrderByDataHoraAsc(StatusEvento.ATIVO, LocalDateTime.now())
                .stream()
                .filter(evento -> temIdadeParaEvento(dataNascimento, evento))
                .map(this::toResumoResponse)
                .sorted(DISPONIVEIS_PRIMEIRO)
                .toList();
    }

    private boolean temIdadeParaEvento(LocalDate dataNascimento, Evento evento) {
        int idade = Period.between(dataNascimento, evento.getDataHora().toLocalDate()).getYears();
        return idade >= evento.getClassificacaoEtaria().getIdadeMinima();
    }

    @Transactional(readOnly = true)
    public EventoDetalheResponse buscarPorId(Long id) {
        Evento evento = buscarEntidade(id);
        return toDetalheResponse(evento);
    }

    @Transactional
    public EventoDetalheResponse criar(EventoRequest request) {
        Evento evento = new Evento();
        evento.setNome(request.nome());
        evento.setDescricao(request.descricao());
        evento.setDataHora(request.dataHora());
        evento.setLocal(request.local());
        evento.setClassificacaoEtaria(request.classificacaoEtaria());
        evento.setTema(request.tema());
        evento.setImagem(request.imagem());
        evento.setStatus(StatusEvento.ATIVO);

        return toDetalheResponse(eventoRepository.save(evento));
    }

    @Transactional
    public EventoDetalheResponse atualizar(Long id, EventoRequest request) {
        Evento evento = buscarEntidade(id);
        evento.setNome(request.nome());
        evento.setDescricao(request.descricao());
        evento.setDataHora(request.dataHora());
        evento.setLocal(request.local());
        evento.setClassificacaoEtaria(request.classificacaoEtaria());
        evento.setTema(request.tema());
        evento.setImagem(request.imagem());

        return toDetalheResponse(eventoRepository.save(evento));
    }

    @Transactional
    public EventoDetalheResponse cancelar(Long id) {
        Evento evento = buscarEntidade(id);
        if (evento.getStatus() == StatusEvento.CANCELADO) {
            throw new NegocioException("Evento já está cancelado", HttpStatus.UNPROCESSABLE_ENTITY);
        }
        evento.setStatus(StatusEvento.CANCELADO);
        return toDetalheResponse(eventoRepository.save(evento));
    }

    public Evento buscarEntidade(Long id) {
        return eventoRepository.findById(id)
                .orElseThrow(() -> new NegocioException("Evento não encontrado", HttpStatus.NOT_FOUND));
    }

    private boolean isVendasAbertas(Evento evento) {
        return evento.getStatus() == StatusEvento.ATIVO
                && evento.getDataHora().isAfter(LocalDateTime.now().plusHours(2));
    }

    private EventoResumoResponse toResumoResponse(Evento evento) {
        List<Setor> setores = evento.getSetores();

        BigDecimal menorPreco = setores.stream()
                .map(Setor::getPreco)
                .min(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);

        boolean esgotado = !setores.isEmpty()
                && setores.stream().allMatch(s -> s.getDisponivel() == 0);

        return new EventoResumoResponse(
                evento.getId(),
                evento.getNome(),
                evento.getDataHora(),
                evento.getLocal(),
                evento.getTema(),
                evento.getImagem(),
                evento.getClassificacaoEtaria(),
                evento.getClassificacaoEtaria().getIdadeMinima(),
                evento.getStatus(),
                menorPreco,
                esgotado,
                isVendasAbertas(evento)
        );
    }

    private EventoDetalheResponse toDetalheResponse(Evento evento) {
        List<SetorResumoResponse> setores = evento.getSetores().stream()
                .map(s -> new SetorResumoResponse(
                        s.getId(), s.getNome(), s.getPreco(), s.getCapacidade(), s.getDisponivel()
                ))
                .toList();

        return new EventoDetalheResponse(
                evento.getId(),
                evento.getNome(),
                evento.getDescricao(),
                evento.getDataHora(),
                evento.getLocal(),
                evento.getTema(),
                evento.getImagem(),
                evento.getClassificacaoEtaria(),
                evento.getClassificacaoEtaria().getIdadeMinima(),
                evento.getStatus(),
                isVendasAbertas(evento),
                setores
        );
    }
}