package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Setor;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface SetorRepository extends JpaRepository<Setor, Long> {
    boolean existsByEventoIdAndNomeIgnoreCase(Long eventoId, String nome);
    boolean existsByEventoIdAndNomeIgnoreCaseAndIdNot(Long eventoId, String nome, Long id);

    // Trava a linha do setor até o fim da transação (SELECT ... FOR UPDATE).
    // Usado na edição do setor para não sobrescrever uma reserva feita ao mesmo tempo (RN08).
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Setor s WHERE s.id = :id")
    Optional<Setor> findByIdComTrava(Long id);
}
