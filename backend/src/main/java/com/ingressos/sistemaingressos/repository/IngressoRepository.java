package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Ingresso;
import com.ingressos.sistemaingressos.model.enums.StatusPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import java.util.List;

public interface IngressoRepository extends JpaRepository<Ingresso, Long> {
    @Query("""
    SELECT COUNT(i) FROM Ingresso i
    WHERE i.pedido.cliente.id = :clienteId
      AND i.setor.evento.id = :eventoId
      AND i.pedido.status IN :statuses
""")
    long contarDoClienteNoEvento(@Param("clienteId") Long clienteId,
                                 @Param("eventoId") Long eventoId,
                                 @Param("statuses") Collection<StatusPedido> statuses);

    @Query("""
    SELECT i FROM Ingresso i
    WHERE i.pedido.cliente.id = :clienteId AND i.pedido.status = :status
    ORDER BY i.setor.evento.dataHora ASC
""")
    List<Ingresso> findDoClienteComStatus(@Param("clienteId") Long clienteId,
                                          @Param("status") StatusPedido status);

    Optional<Ingresso> findByCodigo(UUID codigo);

    List<Ingresso> findByPedidoClienteUsuarioEmailAndPedidoStatus(String email, StatusPedido status);
}
