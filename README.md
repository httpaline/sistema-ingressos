# Celebra · Sistema de venda de ingressos

Projeto final da **Equipe 1 · #ElasTech (PagBank + SoulCode)**.

A cliente se cadastra, escolhe eventos na vitrine ou na agenda, junta ingressos no carrinho (até 4 por evento) e paga no checkout simulado do **ElasBank**. Se a compra parecer suspeita, um **modelo de machine learning** coloca o pedido em análise até o admin decidir. Cada ingresso tem um **QR code** que a portaria lê na entrada. Uma **assistente virtual** responde dúvidas sobre eventos e ingressos.

> Ensaio: 09/12 · Apresentação: 10/12

---

## Sumário

- [Tecnologias](#tecnologias)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Telas do site](#telas-do-site)
- [Como rodar](#como-rodar)
- [Usuários de teste](#usuários-de-teste)
- [Endpoints](#endpoints)
- [Regras de negócio](#regras-de-negócio)
- [Ciclo do pedido](#ciclo-do-pedido)
- [Antifraude](#antifraude)
- [Assistente virtual](#assistente-virtual)
- [Testes](#testes)
- [Equipe](#equipe)

---

## Tecnologias

| Camada | O que usamos |
|---|---|
| Back-end | Java 21, Spring Boot 3.5, Spring Data JPA, Bean Validation, Lombok |
| Segurança | Spring Security com JWT, senhas com BCrypt, perfis CLIENTE, ADMIN e PORTARIA |
| Banco | MySQL 8.4 no Docker (ou H2 em memória para testar rápido) |
| Inteligência artificial | Spring AI com Groq (GPT-OSS 120B), memória de conversa e ferramentas (`@Tool`) |
| Machine learning | Python, scikit-learn (Random Forest), FastAPI |
| Front-end | React 19 com Vite |
| Outros | Swagger (springdoc), QR code com ZXing |

## Estrutura do repositório

```
sistema-ingressos/
├── backend/            API em Spring Boot
│   └── src/main/java/com/ingressos/sistemaingressos/
│       ├── config/       seeders, CORS, Swagger, assistente
│       ├── controller/   endpoints
│       ├── dto/          dados que entram e saem da API
│       ├── exception/    erros de negócio e respostas padronizadas
│       ├── model/        entidades e enums
│       ├── repository/   acesso ao banco
│       ├── security/     JWT, filtro e regras de acesso
│       └── service/      regras de negócio
├── frontend/           site em React
├── ml/                 modelo antifraude e API em Python (veja ml/README.md)
├── scripts/dev.mjs     sobe banco, antifraude, API e site com um comando (npm run dev)
├── package.json        atalhos npm da raiz
├── docker-compose.yml  MySQL
└── .env.example        modelo das variáveis de ambiente
```

## Telas do site

O front se chama **Celebra**: tema escuro, ingressos em forma de selo e ilustrações em estilo xilogravura.

| Tela | Quem vê | O que faz |
|---|---|---|
| Início (`/`) | Todos | Evento em destaque, até 8 cartazes e a seção "Como funciona" |
| Agenda (`/agenda`) | Todos | Todos os eventos, com filtro de data, classificação e "só à venda" |
| Evento (`/eventos/:id`) | Todos | Setores, quantidade, **Comprar agora** ou **Adicionar ao carrinho** |
| Carrinho (`/carrinho`) | Visitante e CLIENTE | Junta ingressos de vários eventos e paga tudo de uma vez |
| Checkout ElasBank (`/compra`) | CLIENTE | Pix ou cartão simulado, com o prazo de 15 minutos da reserva |
| Meus ingressos (`/meus-pedidos`) | CLIENTE | Ingressos com QR code, status e cancelamento |
| Programação (`/admin/eventos`) | ADMIN | Cria eventos (com ilustração ou foto), setores e cancela eventos |
| Análise (`/admin/analise`) | ADMIN | Fila do antifraude: aprovar ou recusar pedidos em análise |
| Portaria (`/portaria`) | PORTARIA, ADMIN | Lê o código do ingresso e libera a entrada |

O site avisa antes da compra quando a cliente já atingiu o limite de 4 ingressos no evento, somando o que já comprou e o que está no carrinho.

## Como rodar

### Jeito rápido: um comando só

Com o Docker Desktop aberto e o `.env` preenchido (passo 2), na raiz do projeto:

```powershell
npm run dev       # MySQL no Docker + antifraude (8000) + API (8080) + site (5173)
npm run dev:h2    # sem Docker: banco H2 em memória (os dados somem ao parar)
npm run db:stop   # desliga o MySQL do Docker
```

O script acha o JDK 21 sozinho, instala as dependências do front e do Python na primeira vez, espera o banco ficar pronto e mostra o log de cada parte com uma cor. `Ctrl+C` para tudo junto.

O antifraude é opcional: se o computador não tiver Python, o script avisa e segue, e o backend calcula o risco por regras.

Os passos abaixo fazem a mesma coisa à mão, uma parte por vez.

### 1. O que precisa ter instalado

- **JDK 21** (com outra versão o Maven não compila)
- **Node.js 20+** (para o front)
- **Docker Desktop** (só se for usar o MySQL)
- **Python 3.13** (só se for rodar o modelo antifraude)

### 2. Variáveis de ambiente

Copie o modelo e preencha os valores:

```powershell
copy .env.example .env
```

| Variável | Para que serve |
|---|---|
| `DB_USER` / `DB_PASSWORD` | Usuário e senha do MySQL |
| `JWT_SECRET` | Chave que assina os tokens. Use um texto longo e aleatório (32 caracteres ou mais) |
| `GROQ_API_KEY` | Chave da Groq para a assistente. Sem ela a API sobe normal, só o chat não responde |
| `GROQ_MODEL` | Opcional. Padrão: `openai/gpt-oss-120b` |

O `.env` está no `.gitignore` e **nunca** deve ir para o GitHub.

### 3. Banco de dados

Escolha uma das opções:

**Opção A: MySQL no Docker** (os dados ficam salvos)

```powershell
docker compose up -d
```

**Opção B: H2 em memória** (sem Docker; os dados somem quando a API para)

Não precisa subir nada. Basta rodar a API com o perfil `h2` no próximo passo.

### 4. API (back-end)

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Com H2 em vez de MySQL:

```powershell
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=h2"
```

A API sobe em http://localhost:8080.

- **Swagger:** http://localhost:8080/swagger-ui.html. Faça login em `POST /auth/login`, copie o token e cole no botão **Authorize**.
- **Console do H2** (só no perfil `h2`): http://localhost:8080/h2-console, com JDBC URL `jdbc:h2:mem:sistema_ingressos`, usuário `sa` e senha vazia.

Ao subir, a API já cria eventos de exemplo e os usuários de teste.

### 5. Front-end

```powershell
cd frontend
npm install
npm run dev
```

O site abre em http://localhost:5173 e conversa com a API em `localhost:8080`.

### 6. Modelo antifraude (opcional)

```powershell
cd ml
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn api:app --port 8000
```

Se essa API não estiver rodando, o Java calcula o risco por pontos e o sistema continua funcionando. Detalhes em [ml/README.md](ml/README.md).

## Usuários de teste

Criados automaticamente ao subir a API:

| Perfil | E-mail | Senha |
|---|---|---|
| ADMIN | `admin@ingressos.com` | `admin1234` |
| PORTARIA | `portaria@ingressos.com` | `portaria1234` |
| CLIENTE | `cliente@ingressos.com` | `cliente1234` |

Também dá para criar outras contas de cliente pelo site ou por `POST /auth/registrar`.

## Endpoints

Rotas marcadas com 🔒 precisam do header `Authorization: Bearer <token>`.

**Autenticação e conta**

| Método | Rota | Quem pode | O que faz |
|---|---|---|---|
| POST | `/auth/registrar` | Todos | Cria a conta de cliente |
| POST | `/auth/login` | Todos | Devolve o token, o nome e o perfil |
| GET | `/me` | 🔒 Logado | Dados da pessoa logada |

**Eventos e setores**

| Método | Rota | Quem pode | O que faz |
|---|---|---|---|
| GET | `/eventos` | Todos | Lista os eventos ativos e futuros |
| GET | `/eventos/{id}` | Todos | Evento com setores, preço e disponibilidade |
| POST | `/eventos` | 🔒 ADMIN | Cria evento (com `tema` de ilustração ou `imagem` opcionais) |
| PUT | `/eventos/{id}` | 🔒 ADMIN | Edita evento |
| PATCH | `/eventos/{id}/cancelar` | 🔒 ADMIN | Cancela evento |
| POST | `/eventos/{id}/setores` | 🔒 ADMIN | Cria setor |
| PUT | `/setores/{id}` | 🔒 ADMIN | Edita setor |

**Pedidos e ingressos**

| Método | Rota | Quem pode | O que faz |
|---|---|---|---|
| POST | `/pedidos` | 🔒 CLIENTE | Compra de 1 a 4 ingressos de um setor |
| GET | `/me/ingressos` | 🔒 CLIENTE | Ingressos da cliente |
| GET | `/ingressos/{codigo}/qrcode` | 🔒 CLIENTE (dona do ingresso) | Imagem PNG do QR code |
| POST | `/pedidos/{id}/pagar` | 🔒 CLIENTE (dona do pedido) | Paga e passa pelo antifraude |
| POST | `/pedidos/{id}/cancelar` | 🔒 CLIENTE (dona do pedido) | Cancela, com reembolso se couber |
| GET | `/me/pedidos` | 🔒 CLIENTE | Pedidos da cliente |
| GET | `/admin/pedidos` | 🔒 ADMIN | Pedidos em análise, do maior risco para o menor |
| POST | `/admin/pedidos/{id}/aprovar` | 🔒 ADMIN | Aprova pedido em análise |
| POST | `/admin/pedidos/{id}/recusar` | 🔒 ADMIN | Recusa e devolve os ingressos ao estoque |
| POST | `/checkin/{codigo}` | 🔒 PORTARIA, ADMIN | Libera a entrada uma única vez |

**Assistente**

| Método | Rota | Quem pode | O que faz |
|---|---|---|---|
| POST | `/api/chat` | 🔒 CLIENTE, ADMIN | Conversa com a assistente virtual |

Erros sempre voltam no mesmo formato: `{ "status": 422, "mensagem": "Vendas encerradas para este evento", "data": "..." }`.

## Regras de negócio

| Nº | Regra |
|---|---|
| RN01 | Não vender mais ingressos do que a capacidade do setor |
| RN02 | Máximo de 4 ingressos por pessoa em cada evento |
| RN03 | Vendas encerram 2 horas antes do evento |
| RN04 | Cancelamento só até 48 horas antes do evento |
| RN05 | Cancelar uma compra paga antes das 48 horas gera reembolso |
| RN06 | Cada ingresso tem um QR code único |
| RN07 | Um ingresso não pode ser usado mais de uma vez |
| RN08 | A reserva é segura mesmo com várias compras ao mesmo tempo |
| RN09 | Compra de alto risco fica em análise |
| RN10 | Não pode haver dois cadastros com o mesmo CPF ou e-mail |
| RN11 | A cliente só vê e mexe nos próprios pedidos |
| RN12 | Pedido não pago expira em 15 minutos |
| RN13 | A cliente precisa ter a idade mínima do evento na data do evento |

**Como a RN08 é garantida:** a reserva é um único `UPDATE` que só baixa o estoque se ainda houver lugar (`WHERE disponivel >= quantidade`). O próprio banco impede que duas compras peguem o mesmo lugar. Num setor com 1 lugar e 10 compras ao mesmo tempo, só uma dá certo; as outras recebem "Setor esgotado".

## Ciclo do pedido

```
                      ┌──────────────► CANCELADO
                      │   (cliente cancela)
AGUARDANDO_PAGAMENTO ─┼──────────────► EXPIRADO
                      │   (15 min sem pagar)
                      │
                      └─ pagar ─┬─ baixo risco ─► PAGO ──► REEMBOLSADO
                                │                  ▲       (cancela com +48h)
                                └─ alto risco ─► EM_ANALISE
                                                   │  └──► RECUSADO
                                                   └─ admin aprova
```

Quando o pedido termina como CANCELADO, EXPIRADO, RECUSADO ou REEMBOLSADO, os ingressos voltam para o estoque. Esses quatro status são finais.

## Antifraude

No pagamento, o `AntifraudeService` manda os dados do pedido para a API em Python (`ml/api.py`). Um **Random Forest** treinado com 5 mil pedidos fictícios devolve a probabilidade de fraude. Se ela passar do limiar escolhido no notebook, o pedido vai para **EM_ANALISE**.

Dados avaliados: idade da conta, quantidade de ingressos, valor total, pedidos nas últimas 24h, pedidos expirados ou recusados antes, horas até o evento e hora da compra.

**Se o Python cair**, o Java calcula o risco por pontos e o sistema não para. Com 50 pontos ou mais, o pedido vai para análise:

| Situação | Pontos |
|---|---|
| Conta criada há menos de 1 hora | +30 |
| Pedido com 4 ingressos | +20 |
| Mais de 3 pedidos nas últimas 24h | +25 |
| Já teve pedidos recusados ou expirados | +15 |
| Menos de 6 horas para o evento | +10 |

O pedido guarda o score e a origem (`MODELO` ou `REGRAS`).

## Assistente virtual

Uma atendente de bilheteria educada e direta, feita com Spring AI e Groq.

- Só fala de eventos e ingressos e não inventa preço nem disponibilidade.
- Lembra da conversa (as últimas 20 mensagens de cada pessoa).
- Consulta dados reais com ferramentas: `listarEventos`, `consultarDisponibilidade`, `meusIngressos` e `meusPedidos`.
- Não compra nem cancela: orienta a usar o site.

## Testes

```powershell
cd backend
.\mvnw.cmd test
```

Os testes usam H2 em memória e valores falsos para as chaves, então não precisam do MySQL nem da Groq.

## Equipe

Aline Souza · Ana Lidia Muxeldt · Maria Fernanda Oliveira · Paloma Silva · Tainara Souza · Wyliane Damaso
