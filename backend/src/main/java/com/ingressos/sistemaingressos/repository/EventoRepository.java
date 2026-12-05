package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Evento;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventoRepository extends JpaRepository<Evento, Long> {
}
