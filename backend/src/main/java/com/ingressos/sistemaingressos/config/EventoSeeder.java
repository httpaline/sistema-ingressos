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
        if (eventoRepository.count() == 0) {
            criarEventosIniciais();
        }
        criarEventosDaApresentacao();
    }

    // Eventos de São Paulo para a apresentação. Entram pelo nome,
    // então aparecem também num banco que já tem dados.
    private void criarEventosDaApresentacao() {
        adicionarSeNaoExistir(
                "Entusiastas de Parafusos",
                "Convenção anual de quem não resiste a uma rosca bem-feita: exposição de parafusos raros, "
                        + "oficina de chave Philips e o concurso do parafuso mais brilhante.",
                diasAFrente(12, 10), "Expo Center Norte, São Paulo - SP",
                ClassificacaoEtaria.LIVRE, "festa",
                new SetorSemente("Pavilhão", 400, "45.00"),
                new SetorSemente("Credencial Colecionador", 60, "120.00"));

        adicionarSeNaoExistir(
                "Loucas por Gatos - O Filme",
                "Pré-estreia do documentário que acompanha sete gatas que mandam na casa, "
                        + "com sessão comentada pelas tutoras.",
                diasAFrente(8, 20), "Cine Belas Artes, São Paulo - SP",
                ClassificacaoEtaria.LIVRE, "noite",
                new SetorSemente("Sala 1", 180, "35.00"),
                new SetorSemente("Poltrona VIP (com sachê)", 20, "70.00"));

        adicionarSeNaoExistir(
                "Orquestra das Panelas",
                "Concerto tocado só com panelas, colheres de pau e uma chaleira solista.",
                diasAFrente(20, 20), "Teatro Bradesco, São Paulo - SP",
                ClassificacaoEtaria.LIVRE, "palco",
                new SetorSemente("Plateia", 300, "80.00"),
                new SetorSemente("Camarote", 40, "180.00"));

        adicionarSeNaoExistir(
                "Stand-up: Minha Planta Morreu de Novo",
                "Uma hora de comédia sobre jardinagem doméstica e outras pequenas tragédias.",
                diasAFrente(6, 21), "Comedy Club Pinheiros, São Paulo - SP",
                ClassificacaoEtaria.QUATORZE, "riso",
                new SetorSemente("Salão", 120, "55.00"));

        adicionarSeNaoExistir(
                "Ópera do Cafezinho",
                "Musical em três atos sobre a disputa pelo último café coado da firma.",
                diasAFrente(30, 19), "Teatro Sérgio Cardoso, São Paulo - SP",
                ClassificacaoEtaria.DEZ, "teatro",
                new SetorSemente("Plateia", 250, "70.00"),
                new SetorSemente("Balcão", 80, "40.00"));

        // Só para maiores de 18: bom para mostrar a RN13
        adicionarSeNaoExistir(
                "Baile das Tias do Zap",
                "A festa mais esperada do grupo da família: flashback, bom dia com glitter e figurinha liberada.",
                diasAFrente(16, 22), "Audio, São Paulo - SP",
                ClassificacaoEtaria.DEZOITO, "festa",
                new SetorSemente("Pista", 600, "60.00"),
                new SetorSemente("Área VIP", 100, "150.00"));

        adicionarSeNaoExistir(
                "Nossa Formatura - SoulCode - ElasBank",
                "A noite de formatura da turma #ElasTech: entrega dos certificados, "
                        + "apresentação dos projetos finais e muita comemoração.",
                DATA_FORMATURA, "Espaço das Américas, São Paulo - SP",
                ClassificacaoEtaria.LIVRE, "festa",
                new SetorSemente("Convidados", 300, "50.00"),
                new SetorSemente("Mesa da Família", 40, "120.00"));
        // Se o banco já tinha a formatura com outra data, acerta para 13/12
        eventoRepository.findFirstByNome("Nossa Formatura - SoulCode - ElasBank")
                .filter(f -> !DATA_FORMATURA.equals(f.getDataHora()))
                .ifPresent(f -> {
                    f.setDataHora(DATA_FORMATURA);
                    eventoRepository.save(f);
                });

        // Todos os setores sem ingresso: aparece como esgotado
        Evento esgotado = adicionarSeNaoExistir(
                "Campeonato Paulista de Cochilo",
                "Quem dormir mais rápido leva o troféu travesseiro de ouro. Ingressos esgotados!",
                diasAFrente(10, 14), "Parque Ibirapuera, São Paulo - SP",
                ClassificacaoEtaria.LIVRE, "noite",
                new SetorSemente("Arquibancada", 200, "25.00"));
        if (esgotado != null) {
            esgotado.getSetores().forEach(s -> s.setDisponivel(0));
            eventoRepository.save(esgotado);
        }
    }

    private static final LocalDateTime DATA_FORMATURA = LocalDateTime.of(2026, 12, 13, 19, 0);

    private record SetorSemente(String nome, int capacidade, String preco) {}

    private Evento adicionarSeNaoExistir(String nome, String descricao, LocalDateTime dataHora, String local,
                                         ClassificacaoEtaria classificacao, String tema, SetorSemente... setores) {
        if (eventoRepository.existsByNome(nome)) {
            return null;
        }
        Evento evento = criarEvento(nome, descricao, dataHora, local, classificacao);
        evento.setTema(tema);
        List<Setor> lista = new java.util.ArrayList<>();
        for (SetorSemente s : setores) {
            lista.add(criarSetor(evento, s.nome(), s.capacidade(), new BigDecimal(s.preco())));
        }
        evento.setSetores(lista);
        return eventoRepository.save(evento);
    }

    private LocalDateTime diasAFrente(int dias, int hora) {
        return LocalDateTime.now().plusDays(dias).withHour(hora).withMinute(0).withSecond(0).withNano(0);
    }

    private void criarEventosIniciais() {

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
