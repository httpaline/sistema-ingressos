# Projeto Final ElasTech — Venda de Ingressos

> **Status:** 🟡 Planejamento

Sistema de venda de ingressos com **controle de concorrência**, **antifraude com Machine Learning** contra cambistas e uma **assistente virtual** com Spring AI.

**Equipe 1 · #ElasTech (PagBank + SoulCode)** · Ensaio: 09/12 · Apresentação: 10/12

## ✅ Requisitos

**Obrigatórios**
- [ ] API Java/Spring em camadas (model, dto, controller, service)
- [ ] Entidades com JPA: `Usuaria`, `Evento`, `Setor`, `Compra`, `Ingresso`
- [ ] Erros tratados com mensagens claras
- [ ] Assistente virtual (Spring AI + Groq) com system prompt e memória
- [ ] Modelo de ML em `ml/` (detector de fraudes do Projeto 3)
- [ ] 5+ regras de negócio
- [ ] Chave do Groq só em variável de ambiente
- [ ] Commits de todas as integrantes

**Bônus**
- [ ] Swagger
- [ ] Ferramentas na assistente (`@Tool`)
- [ ] Login com JWT
- [ ] Perfis e permissões
- [ ] Testes unitários
- [ ] Front-end
- [ ] Deploy

## 📐 Regras de negócio

1. Não vender mais ingressos do que a capacidade do setor.
2. Máximo de 4 ingressos por pessoa por evento.
3. Vendas encerram 2h antes do evento.
4. Compras de alto risco (antifraude) ficam em análise.
5. Cancelamento só até 48h antes do evento.
6. Um ingresso deve possuir um código QR único.
7. Um ingresso não pode ser utilizado mais de uma vez.
8. Uma compra aprovada deve reservar e baixar a disponibilidade dos ingressos de forma segura, mesmo com compras simultâneas.

## ▶️ Como rodar

Na raiz do projeto, com o Docker Desktop aberto e o arquivo `.env` preenchido (`DB_USER`, `DB_PASSWORD`, `JWT_SECRET`):

```bash
npm run dev       # MySQL no Docker + backend (8080) + front (5173)
npm run dev:h2    # sem Docker: banco H2 em memória (os dados somem ao parar)
npm run db:stop   # desliga o MySQL do Docker
```

O script acha o Java 21 sozinho, instala as dependências do front na primeira vez e mostra o log de cada parte com uma cor. `Ctrl+C` para backend e front juntos.

## 🛠️ Tecnologias

Java · Spring Boot · Spring Data JPA · Spring AI · Groq · PostgreSQL · Python · scikit-learn · Docker

## 👩‍💻 Equipe

Aline Souza · Ana Lidia Muxeldt · Maria Fernanda Francisco · Paloma Silva · Tainara Souza · Wyliane Damaso
