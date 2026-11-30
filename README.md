# Sistema de Gestão Escolar

Trabalho Final da disciplina **Arquitetura de Software (2026.2)** — Universidade Federal do Ceará (UFC) — **Equipe 5**.

Aplicação web para a rotina acadêmica de uma instituição de ensino, projetada segundo a **Arquitetura Hexagonal (Ports and Adapters)** e documentada com o **modelo C4 (Structurizr)**.

- **Domínio sorteado:** Tema 7 — Sistema de Gestão Escolar
- **Estilo arquitetural:** Arquitetura Hexagonal (Ports and Adapters)

## Equipe

| Integrante | Matrícula | Responsabilidade principal |
|---|---|---|
| Cícero Higor de Medeiros Carnaúba | 574228 | Documento de visão (estruturação e revisão) |
| Emilly Wictoria Pinheiro Ferreira | 567253 | Documento de funcionalidades |
| Gabriel Ribeiro de Sousa | 567908 | Diagrama de Container e documento de entrega (decisão arquitetural) |
| Kawan Torres Lopes | 563869 | Diagramas |
| Layssa da Silva de Oliveira | 564923 | Documento de visão (redação) |
| Mel Barbosa Mello | 571597 | README, Issues do GitHub e revisão do documento de funcionalidades |

> A divisão detalhada das atividades está nas **Issues** deste repositório.

## Sobre o sistema

O foco é centralizar o fluxo acadêmico básico entre secretaria, professores e alunos: cadastro de usuários, criação de turmas, efetivação de matrículas, lançamento de notas e consulta de boletim escolar.

### Perfis de acesso

| Perfil | Pode | Restrições |
|---|---|---|
| **Administrador** (`ADMIN`) | Cadastrar alunos e professores, criar turmas (código, disciplina, período letivo e professor titular), matricular alunos e listar registros | Não realiza lançamento de notas |
| **Professor** (`PROFESSOR`) | Consultar suas turmas vinculadas com lista de alunos matriculados e lançar/editar notas | Não cria turmas, não cadastra usuários e não acessa turmas de outros professores |
| **Aluno** (`ALUNO`) | Consultar suas turmas ativas e visualizar o boletim (notas, média e situação) | Acesso somente leitura aos próprios dados |

### Funcionalidades (Requisitos Funcionais)

| ID | Funcionalidade | Perfil |
|---|---|---|
| RF01 | Autenticação de Usuário (Login via e-mail/matrícula e senha com token JWT) | Todos |
| RF02 | Autorização por Perfil (restrição de rotas e casos de uso por papel) | Todos |
| RF03 | Cadastrar Usuários (Alunos e Professores) | Administrador |
| RF04 | Cadastrar Turma (código, disciplina, período letivo e professor responsável) | Administrador |
| RF05 | Matricular Aluno em Turma | Administrador |
| RF06 | Listar Alunos, Professores e Turmas | Administrador |
| RF07 | Listar Turmas Vinculadas (com alunos matriculados) | Professor |
| RF08 | Lançar e Editar Notas | Professor |
| RF09 | Consultar Turmas Matriculadas | Aluno |
| RF10 | Visualizar o boletim da turma (notas, média e situação) ao abri-la em Minhas Turmas | Aluno |

### Regras de negócio

- **RN01 — Intervalo válido de notas:** toda nota deve estar entre `0,0` e `10,0`.
- **RN02 — Vínculo obrigatório do professor:** apenas o professor titular da turma pode lançar ou alterar notas daquela turma.
- **RN03 — Unicidade de matrícula:** um aluno não pode ser matriculado mais de uma vez na mesma turma e período letivo. A reativação de uma matrícula encerrada reaproveita o registro existente.
- **RN04 — Pré-requisito de matrícula para nota:** só é permitido lançar notas para alunos com matrícula ativa na turma.
- **RN05 — Cálculo de situação no boletim:** *Aprovado* (média ≥ 7,0), *Reprovado* (média < 7,0) ou *Em andamento* (sem notas lançadas). A comparação usa a média antes do arredondamento para exibição.

### Fluxos principais

1. **Administrador:** login → cadastra professor e aluno → cria turma vinculada ao professor → matricula o aluno na turma.
2. **Professor:** login → consulta suas turmas vinculadas → abre a turma e lança a nota do aluno matriculado.
3. **Aluno:** login → acessa o boletim acadêmico → visualiza nota, média e situação na disciplina.

## Arquitetura

A aplicação segue a **Arquitetura Hexagonal (Ports and Adapters)**, isolando as regras acadêmicas de frameworks e do banco de dados.

- **Domínio (núcleo):** entidades `Usuario`, `Turma`, `Matricula` e `Nota` e objeto de valor `Boletim`, sem dependência de framework web ou driver de banco.
- **Portas de entrada (Input / Driving Ports):** contratos dos casos de uso (`AutenticarUsuarioPort`, `ValidarTokenPort`, `CadastrarUsuarioPort`, `ListarUsuariosPort`, `CriarTurmaPort`, `ConsultarTurmasPort`, `ListarTurmasProfessorPort`, `MatricularAlunoPort`, `ListarMatriculasPort`, `LancarNotaPort` e `ConsultarBoletimPort`), acionados por adaptadores primários (Controllers REST).
- **Portas de saída (Output / Driven Ports):** interfaces de persistência e autenticação (`AuthServicePort`, `UsuarioRepoPort`, `TurmaRepoPort`, `MatriculaRepoPort` e `NotaRepoPort`), implementadas por adaptadores secundários (`JwtBcryptAuthAdapter`, `UsuarioRepositoryAdapter`, `TurmaRepositoryAdapter`, `MatriculaRepositoryAdapter` e `NotaRepositoryAdapter`).

### Containers (C4 — nível 2)

| Container | Tecnologia | Responsabilidade |
|---|---|---|
| Aplicação Web (Frontend) | React / TypeScript (SPA) | Interface gráfica no navegador para os três perfis (comunicação via HTTPS/JSON) |
| API de Gestão Escolar (Backend) | Node.js / TypeScript (REST API) | Casos de uso e regras de negócio no núcleo hexagonal + adaptadores REST e SQL |
| Banco de Dados | PostgreSQL (ou SQLite em dev) | Persistência de usuários, perfis, turmas, matrículas e notas |

O HTTPS dos diagramas se refere à implantação. A execução local abaixo usa HTTP. O adaptador de banco executa SQL via conexão no PostgreSQL e acessa um arquivo local no SQLite.

### Endpoints REST

| Fluxo / RF | Endpoint | Perfil |
|---|---|---|
| Autenticação (RF01) | `POST /auth/login` | Público |
| Cadastro de Usuários (RF03) | `POST /usuarios` | `ADMIN` |
| Listagem de Usuários (RF06) | `GET /usuarios` | `ADMIN` |
| Criação de Turma (RF04) | `POST /turmas` | `ADMIN` |
| Resumo de Turmas por Perfil (RF06, RF07, RF09) | `GET /turmas` | `ADMIN` / `PROFESSOR` / `ALUNO` |
| Turmas do Professor com Alunos Ativos e Notas (RF07) | `GET /professores/me/turmas` | `PROFESSOR` |
| Criação e Listagem de Matrículas (RF05, RF06) | `POST /matriculas` · `GET /matriculas` | `ADMIN` |
| Lançamento de Notas (RF08) | `POST /notas` · `PUT /notas/:id` | `PROFESSOR` |
| Consulta de Boletim (RF10) | `GET /boletim` | `ALUNO` |

### Diagramas (C4)

Os códigos-fonte dos diagramas ficam em [`docs/`](docs/) e as imagens estáticas em [`docs/img/`](docs/img/):

- **Structurizr Local (interativo, com drill-down C1 → C2 → C3 → C4 dentro do próprio Structurizr):** [`docs/workspace.dsl`](docs/workspace.dsl)
  ```bash
  docker run -it --rm -p 8080:8080 -u "$(id -u):$(id -g)" -v "$PWD/docs:/usr/local/structurizr" structurizr/structurizr:latest local
  ```
  Acesse `http://localhost:8080` e clique duas vezes em qualquer componente do C3 para abrir o SVG do seu diagrama de código (C4). O Structurizr Local carrega os SVGs de `docs/img/code/`, que devem ser atualizados quando o PlantUML mudar.
- **Imagens C1, C2 e C3:** são exportadas do visualizador do Structurizr a partir de `docs/workspace.dsl`. Para atualizá-las, abra a vista correspondente no Structurizr Local e use o menu de exportação de PNG ou SVG.
- **Structurizr Playground Web (sem instalação):** copie e cole [`docs/workspace-web.dsl`](docs/workspace-web.dsl) em [playground.structurizr.com](https://playground.structurizr.com) — o duplo clique em cada componente do C3 abre o respectivo diagrama de código (SVG) em uma nova aba.
- **Fontes C4 (PlantUML):** os 16 diagramas de código (um por componente do C3) estão em [`docs/code/`](docs/code/).

Checklist dos níveis C4:

- [x] **Nível 1 — Contexto** ([PNG](docs/img/contexto.png) · [DSL](docs/workspace.dsl))
- [x] **Nível 2 — Containers** ([PNG](docs/img/containers.png) · [DSL](docs/workspace.dsl))
- [x] **Nível 3 — Componentes** ([SVG](docs/img/componentes.svg) · [PNG](docs/img/componentes.png) · [DSL](docs/workspace.dsl))
- [x] **Nível 4 — Código (16 componentes em PlantUML)** ([SVGs](docs/img/code/) · [Fontes `.puml`](docs/code/) · [DSL Local](docs/workspace.dsl) · [DSL Web](docs/workspace-web.dsl))

#### C1 — Diagrama de Contexto

[![C1 — Diagrama de Contexto](docs/img/contexto.png)](docs/img/contexto.png)

#### C2 — Diagrama de Containers

[![C2 — Diagrama de Containers](docs/img/containers.png)](docs/img/containers.png)

#### C3 — Diagrama de Componentes (Arquitetura Hexagonal)

[![C3 — Diagrama de Componentes](docs/img/componentes.svg)](docs/img/componentes.svg)

No C3, as setas das portas de saída para os adaptadores mostram a ligação em execução. No código, os adaptadores implementam as interfaces do núcleo e são injetados em `backend/src/main/app.ts`.

#### C4 — Diagrama de Código (`Security & Auth Core`)

Exemplo em destaque (componente do núcleo responsável por RF01/RF02):

[![C4 — Security & Auth Core](docs/img/code/security-auth-core.svg)](docs/img/code/security-auth-core.svg)

Demais diagramas de código C4 (um por componente do C3):

- **Driving Adapters (Entrada HTTP):**
  - [Autenticação HTTP (`AuthController` e `AuthMiddleware`)](docs/img/code/auth-controller.svg) ([`.puml`](docs/code/auth-controller.puml))
  - [`AcademicoController`](docs/img/code/academico-controller.svg) ([`.puml`](docs/code/academico-controller.puml))
  - [`AvaliacaoController`](docs/img/code/avaliacao-controller.svg) ([`.puml`](docs/code/avaliacao-controller.puml))
- **Núcleo Hexagonal (Casos de Uso e Domínio):**
  - [`Gestão Acadêmica Core`](docs/img/code/gestao-academica-core.svg) ([`.puml`](docs/code/gestao-academica-core.puml))
  - [`Avaliação e Notas Core`](docs/img/code/avaliacao-notas-core.svg) ([`.puml`](docs/code/avaliacao-notas-core.puml))
- **Output Ports (Interfaces do Núcleo):**
  - [`AuthServicePort`](docs/img/code/auth-service-port.svg) ([`.puml`](docs/code/auth-service-port.puml))
  - [`UsuarioRepoPort`](docs/img/code/usuario-repo-port.svg) ([`.puml`](docs/code/usuario-repo-port.puml))
  - [`TurmaRepoPort`](docs/img/code/turma-repo-port.svg) ([`.puml`](docs/code/turma-repo-port.puml))
  - [`MatriculaRepoPort`](docs/img/code/matricula-repo-port.svg) ([`.puml`](docs/code/matricula-repo-port.puml))
  - [`NotaRepoPort`](docs/img/code/nota-repo-port.svg) ([`.puml`](docs/code/nota-repo-port.puml))
- **Driven Adapters (Saída / Infraestrutura):**
  - [`JwtBcryptAuthAdapter`](docs/img/code/jwt-bcrypt-auth-adapter.svg) ([`.puml`](docs/code/jwt-bcrypt-auth-adapter.puml))
  - [`UsuarioRepositoryAdapter`](docs/img/code/usuario-repository-adapter.svg) ([`.puml`](docs/code/usuario-repository-adapter.puml))
  - [`TurmaRepositoryAdapter`](docs/img/code/turma-repository-adapter.svg) ([`.puml`](docs/code/turma-repository-adapter.puml))
  - [`MatriculaRepositoryAdapter`](docs/img/code/matricula-repository-adapter.svg) ([`.puml`](docs/code/matricula-repository-adapter.puml))
  - [`NotaRepositoryAdapter`](docs/img/code/nota-repository-adapter.svg) ([`.puml`](docs/code/nota-repository-adapter.puml))

## Estrutura do repositório

```text
.
├── README.md
├── docs/
│   ├── workspace.dsl                 # Structurizr DSL — Local (C1, C2, C3 e 16 Image Views C4)
│   ├── workspace-web.dsl             # Structurizr DSL — Playground Web (links C4 via Kroki)
│   ├── code/                         # 16 diagramas de código C4 em PlantUML (.puml)
│   └── img/                          # Imagens exportadas dos diagramas (PNG e SVG)
│       ├── contexto.png              # Diagrama C1 — Contexto
│       ├── containers.png            # Diagrama C2 — Containers
│       ├── componentes.{svg,png}     # Diagrama C3 — Componentes (Arquitetura Hexagonal)
│       └── code/                     # 16 diagramas C4 (SVG) gerados a partir de docs/code/*.puml
├── backend/                          # API Node.js / TypeScript (Arquitetura Hexagonal)
│   └── src/
│       ├── core/
│       │   ├── domain/               # Entidades, Boletim, autorização e erros de domínio
│       │   ├── ports/
│       │   │   ├── in/               # Input Ports (contratos dos casos de uso)
│       │   │   └── out/              # Output Ports (contratos de repositórios e auth)
│       │   └── usecases/             # Implementações dos casos de uso (AutenticarUsuarioUseCase, ValidarTokenUseCase, ...)
│       ├── adapters/
│       │   ├── inbound/http/         # AuthController, AuthMiddleware (JWT/RBAC), rotas REST e errorHandler
│       │   └── outbound/             # JwtBcryptAuthAdapter, UsuarioRepositoryAdapter, SQLite/PostgreSQL e seed
│       └── main/                     # Composição de dependências (app.ts) e servidor
└── frontend/                         # Aplicação web React / TypeScript (Vite SPA)
    └── src/
        ├── components/               # Componentes modularizados (auth/, layout/, notas/, turmas/, ui/, AppLayout, ProtectedRoute)
        ├── contexts/                 # Contexto de sessão e autenticação (AuthContext)
        ├── hooks/                    # Estado e ações por tela (useTurmasProfessor)
        ├── pages/                    # Login, Perfil e telas separadas por perfil (admin, professor, aluno)
        ├── services/                 # Cliente HTTP com Bearer JWT e serviços para as rotas da API
        ├── utils/                    # Funções puras de apoio (notas, texto, erros)
        └── styles/                   # CSS modularizado (tokens, base, layout, login, modal, notas, perfil, global)
```

## Como executar

Pré-requisitos: **Node.js 20+** e **npm**. Por padrão em desenvolvimento, a API utiliza **SQLite** automaticamente (sem necessidade de subir banco externo), podendo alternar para **PostgreSQL** via `.env`.

### 1. Backend (API — porta `3333`)

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Teste de saúde da API: `GET http://localhost:3333/health`

### 2. Frontend (SPA — porta `5173`)

Em outro terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Acesse no navegador: `http://localhost:5173`

### 3. Usuários iniciais em desenvolvimento (RF01)

Ao iniciar o backend em desenvolvimento (`NODE_ENV !== 'production'`), o seed cria automaticamente três usuários de teste (sem sobrescrever registros já existentes):

| Perfil | E-mail | Matrícula | Senha |
|---|---|---|---|
| **Administrador** (`ADMIN`) | `admin@email.com` | `ADM001` | `adminadmin` |
| **Professor** (`PROFESSOR`) | `professor@escola.edu.br` | `PROF001` | `123456` |
| **Aluno** (`ALUNO`) | `aluno@escola.edu.br` | `2026001` | `123456` |

## Cronograma

| Data | Entrega |
|---|---|
| 16/11 e 17/11 | Equipe alinhada, app e funcionalidades documentados, estilo arquitetural, repositório criado, diagramas de Contexto e Container |
| 23/11 e 24/11 | Diagramas de Componentes e Código |
| 01/12, 07/12 e 08/12 | Código rodando, conformidade com os diagramas e apresentação para a turma |

## Documentos do projeto

- [Sistema de Gestão Escolar (SGE) — Documento Unificado (Visão, Funcionalidades, Decisão Arquitetural e C4)](https://docs.google.com/document/d/1CdxFBy4iiEE1bsGDHWTYpxofOFxN5htDREQ7_m_QvFA/edit)
