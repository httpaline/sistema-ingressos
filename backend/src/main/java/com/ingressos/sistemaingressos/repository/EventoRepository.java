package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.enums.StatusEvento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface EventoRepository extends JpaRepository<Evento, Long> {
    List<Evento> findByStatusAndDataHoraAfterOrderByDataHoraAsc(StatusEvento status, LocalDateTime agora);

    boolean existsByNome(String nome);

    Optional<Evento> findFirstByNome(String nome);
}
