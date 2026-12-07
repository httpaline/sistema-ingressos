package com.ingressos.sistemaingressos.service;

import com.ingressos.sistemaingressos.model.Cliente;
import com.ingressos.sistemaingressos.repository.ClienteRepository;
import org.springframework.stereotype.Service;

@Service
public class UsuarioLogadoService {
    private final ClienteRepository clienteRepository;

    public UsuarioLogadoService(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    public Cliente clienteAtual(){
        return clienteRepository.findById(1L)
                .orElseThrow(() -> new IllegalStateException("Cliente 1 não existe. Cadastre um cliente para testar."));
    }
}
