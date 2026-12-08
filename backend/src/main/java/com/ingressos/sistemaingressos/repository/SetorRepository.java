package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Setor;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface SetorRepository extends JpaRepository<Setor, Long> {
    boolean existsByEventoIdAndNomeIgnoreCase(Long eventoId, String nome);
    boolean existsByEventoIdAndNomeIgnoreCaseAndIdNot(Long eventoId, String nome, Long id);

    // Trava a linha do setor até o fim da transação (SELECT ... FOR UPDATE).
    // Usado na edição do setor para não sobrescrever uma reserva feita ao mesmo tempo (RN08).
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Setor s WHERE s.id = :id")
    Optional<Setor> findByIdComTrava(Long id);
    @Modifying
    @Query("UPDATE Setor s SET s.disponivel = s.disponivel - :qtd " +
            "WHERE s.id = :id AND s.disponivel >= :qtd")
    int reservar(@Param("id")Long id, @Param("qtd") int qtd);

    @Modifying
    @Query("UPDATE Setor s SET s.disponivel = s.disponivel + :qtd WHERE s.id = :id")
    int liberar(@Param("id") Long id, @Param("qtd") int qtd);
}
