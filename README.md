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

## 🛠️ Tecnologias

Java · Spring Boot · Spring Data JPA · Spring AI · Groq · PostgreSQL · Python · scikit-learn · Docker

## 👩‍💻 Equipe

Aline Souza · Ana Lidia Muxeldt · Maria Fernanda Francisco · Paloma Silva · Tainara Souza · Wyliane Damaso
