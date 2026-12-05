package com.ingressos.sistemaingressos.repository;

import com.ingressos.sistemaingressos.model.Ingresso;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IngressoRepository extends JpaRepository<Ingresso, Long> {
}
