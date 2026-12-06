package com.ingressos.sistemaingressos.config;

import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.model.enums.ClassificacaoEtaria;
import com.ingressos.sistemaingressos.model.enums.StatusEvento;
import com.ingressos.sistemaingressos.repository.EventoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class EventoSeeder implements CommandLineRunner {

    private final EventoRepository eventoRepository;

    @Override
    public void run(String... args) {
        if (eventoRepository.count() > 0) {
            return;
        }

        Evento show = criarEvento(
                "Show da Banda Aurora",
                "Turnê de 10 anos da banda.",
                LocalDateTime.now().plusDays(15).withHour(21).withMinute(0).withSecond(0).withNano(0),
                "Arena Recife",
                ClassificacaoEtaria.DEZOITO
        );
        show.setSetores(List.of(
                criarSetor(show, "Pista", 500, new BigDecimal("150.00")),
                criarSetor(show, "VIP", 50, new BigDecimal("400.00"))
        ));

        Evento teatro = criarEvento(
                "Peça Auto da Lua",
                "Espetáculo premiado para toda a família.",
                LocalDateTime.now().plusDays(10).withHour(19).withMinute(0).withSecond(0).withNano(0),
                "Teatro Santa Isabel",
                ClassificacaoEtaria.LIVRE
        );
        teatro.setSetores(List.of(
                criarSetor(teatro, "Plateia", 200, new BigDecimal("60.00")),
                criarSetor(teatro, "Camarote", 40, new BigDecimal("120.00"))
        ));

        Evento festival = criarEvento(
                "Festival Noite Indie",
                "Cinco bandas independentes no mesmo palco.",
                LocalDateTime.now().plusDays(25).withHour(18).withMinute(0).withSecond(0).withNano(0),
                "Parque de Exposições",
                ClassificacaoEtaria.DEZESSEIS
        );
        festival.setSetores(List.of(
                criarSetor(festival, "Pista", 300, new BigDecimal("90.00")),
                criarSetor(festival, "Frontstage", 80, new BigDecimal("210.00"))
        ));

        // Evento começando em 1h30 para demonstrar a RN03 (vendasAbertas = false)
        Evento standup = criarEvento(
                "Stand-up de Última Hora",
                "Sessão extra de comédia — vendas encerradas a menos de 2h do início.",
                LocalDateTime.now().plusMinutes(90).withSecond(0).withNano(0),
                "Clube do Riso",
                ClassificacaoEtaria.QUATORZE
        );
        standup.setSetores(List.of(
                criarSetor(standup, "Salão Principal", 100, new BigDecimal("50.00"))
        ));

        eventoRepository.saveAll(List.of(show, teatro, festival, standup));
    }

    private Evento criarEvento(String nome, String descricao, LocalDateTime dataHora,
                               String local, ClassificacaoEtaria classificacao) {
        Evento e = new Evento();
        e.setNome(nome);
        e.setDescricao(descricao);
        e.setDataHora(dataHora);
        e.setLocal(local);
        e.setClassificacaoEtaria(classificacao);
        e.setStatus(StatusEvento.ATIVO);
        return e;
    }

    private Setor criarSetor(Evento evento, String nome, int capacidade, BigDecimal preco) {
        Setor s = new Setor();
        s.setEvento(evento);
        s.setNome(nome);
        s.setCapacidade(capacidade);
        s.setDisponivel(capacidade);
        s.setPreco(preco);
        return s;
    }
}
