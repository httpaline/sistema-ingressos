package com.ingressos.sistemaingressos.model;

import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import com.ingressos.sistemaingressos.model.enums.StatusEvento;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "eventos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Evento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(nullable = false)
    private LocalDateTime dataHora;

    @Column(nullable = false)
    private String local;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ClassificacaoEtaria classificacaoEtaria;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusEvento statusEvento = StatusEvento.ATIVO;

    @OneToMany(mappedBy = "evento", cascade = CascadeType.ALL)
    private List<Setor> setores = new ArrayList<>();
}
