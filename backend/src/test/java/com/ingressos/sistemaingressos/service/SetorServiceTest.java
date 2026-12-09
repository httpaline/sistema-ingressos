package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.dto.SetorRequest;
import com.ingressos.sistemaingressos.dto.SetorResponse;
import com.ingressos.sistemaingressos.exception.NegocioException;
import com.ingressos.sistemaingressos.model.Evento;
import com.ingressos.sistemaingressos.model.Setor;
import com.ingressos.sistemaingressos.repository.SetorRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SetorServiceTest {

    @Mock
    private SetorRepository setorRepository;

    @Mock
    private EventoService eventoService;

    @InjectMocks
    private SetorService setorService;

    @Test
    @DisplayName("Deve lançar 404 ao buscar setor inexistente")
    void deveLancar404QuandoSetorNaoExistir() {
        when(setorRepository.findById(99L)).thenReturn(Optional.empty());

        NegocioException ex = assertThrows(NegocioException.class, () -> setorService.buscar(99L));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    @DisplayName("Deve criar setor com disponivel igual a capacidade")
    void deveCriarSetorComDisponivelIgualCapacidade() {
        Evento evento = new Evento();
        evento.setId(1L);

        SetorRequest request = new SetorRequest("Pista", 500, new BigDecimal("150.00"));

        when(eventoService.buscarEntidade(1L)).thenReturn(evento);
        when(setorRepository.existsByEventoIdAndNomeIgnoreCase(1L, "Pista")).thenReturn(false);
        when(setorRepository.save(any(Setor.class))).thenAnswer(inv -> {
            Setor salvo = inv.getArgument(0);
            salvo.setId(10L);
            return salvo;
        });

        SetorResponse response = setorService.criar(1L, request);

        assertEquals(10L, response.id());
        assertEquals(500, response.capacidade());
        assertEquals(500, response.disponivel());
    }

    @Test
    @DisplayName("Deve lançar 409 ao criar setor com nome duplicado no mesmo evento")
    void deveLancar409AoCriarSetorDuplicado() {
        Evento evento = new Evento();
        evento.setId(1L);

        SetorRequest request = new SetorRequest("Pista", 500, new BigDecimal("150.00"));

        when(eventoService.buscarEntidade(1L)).thenReturn(evento);
        when(setorRepository.existsByEventoIdAndNomeIgnoreCase(1L, "Pista")).thenReturn(true);

        NegocioException ex = assertThrows(NegocioException.class, () -> setorService.criar(1L, request));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(setorRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve recalcular disponivel ao atualizar capacidade do setor")
    void deveRecalcularDisponivelAoAtualizarSetor() {
        Evento evento = new Evento();
        evento.setId(1L);

        // Capacidade 100, disponivel 70 -> 30 ingressos já vendidos
        Setor setor = new Setor(5L, evento, "Pista", 100, 70, new BigDecimal("100.00"));
        SetorRequest request = new SetorRequest("Pista Premium", 120, new BigDecimal("130.00"));

        when(setorRepository.findByIdComTrava(5L)).thenReturn(Optional.of(setor));
        when(setorRepository.existsByEventoIdAndNomeIgnoreCaseAndIdNot(1L, "Pista Premium", 5L)).thenReturn(false);
        when(setorRepository.save(any(Setor.class))).thenAnswer(inv -> inv.getArgument(0));

        SetorResponse response = setorService.atualizar(5L, request);

        assertEquals("Pista Premium", response.nome());
        assertEquals(120, response.capacidade());
        assertEquals(90, response.disponivel()); // 120 - 30 vendidos
    }

    @Test
    @DisplayName("Deve lançar 409 ao atualizar setor para nome já existente no evento")
    void deveLancar409AoAtualizarParaNomeDuplicado() {
        Evento evento = new Evento();
        evento.setId(1L);

        Setor setor = new Setor(5L, evento, "Pista", 100, 70, new BigDecimal("100.00"));
        SetorRequest request = new SetorRequest("VIP", 100, new BigDecimal("200.00"));

        when(setorRepository.findByIdComTrava(5L)).thenReturn(Optional.of(setor));
        when(setorRepository.existsByEventoIdAndNomeIgnoreCaseAndIdNot(1L, "VIP", 5L)).thenReturn(true);

        NegocioException ex = assertThrows(NegocioException.class, () -> setorService.atualizar(5L, request));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(setorRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve lançar 422 ao reduzir capacidade para menos que os ingressos já vendidos")
    void deveLancar422QuandoNovaCapacidadeMenorQueVendidos() {
        Evento evento = new Evento();
        evento.setId(1L);

        // 30 vendidos (100 - 70), tentando reduzir para 20
        Setor setor = new Setor(5L, evento, "Pista", 100, 70, new BigDecimal("100.00"));
        SetorRequest request = new SetorRequest("Pista", 20, new BigDecimal("100.00"));

        when(setorRepository.findByIdComTrava(5L)).thenReturn(Optional.of(setor));
        when(setorRepository.existsByEventoIdAndNomeIgnoreCaseAndIdNot(1L, "Pista", 5L)).thenReturn(false);

        NegocioException ex = assertThrows(NegocioException.class, () -> setorService.atualizar(5L, request));

        assertEquals(HttpStatus.UNPROCESSABLE_ENTITY, ex.getStatus());
        verify(setorRepository, never()).save(any());
    }
}