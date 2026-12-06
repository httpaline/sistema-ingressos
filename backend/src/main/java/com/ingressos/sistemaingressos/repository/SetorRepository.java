package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Setor;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SetorRepository extends JpaRepository<Setor, Long> {
    boolean existsByEventoIdAndNomeIgnoreCase(Long eventoId, String nome);
    boolean existsByEventoIdAndNomeIgnoreCaseAndIdNot(Long eventoId, String nome, Long id);
}
