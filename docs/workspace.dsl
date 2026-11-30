workspace "Sistema de Gestão Escolar" "Arquitetura Hexagonal - Modelo C4 (Equipe 5)" {

    model {
        aluno = person "Aluno" "Consulta turmas matriculadas e visualiza o boletim acadêmico."
        professor = person "Professor" "Consulta suas turmas vinculadas e lança ou edita notas dos alunos."
        admin = person "Administrador" "Gerencia cadastros de alunos, professores, turmas e matrículas."

        sistemaEscolar = softwareSystem "Sistema de Gestão Escolar" "Aplicação web para gerenciamento acadêmico de alunos, turmas e notas." {

            webApp = container "Aplicação Web (Frontend)" "Interface web responsiva para acesso diferenciado de alunos, professores e administradores." "React / TypeScript (SPA)" "Web Browser"

            apiBackend = container "API de Gestão Escolar (Backend)" "Implementa os casos de uso e regras de negócio acadêmicas seguindo a Arquitetura Hexagonal (Ports and Adapters)." "Node.js / TypeScript (REST API)" {

                # Faixa 1: Driving Side (Adaptadores de Entrada REST)
                authController = component "Autenticação HTTP" "AuthController atende POST /auth/login (RF01). AuthMiddleware valida JWT e aplica RBAC nas rotas protegidas (RF02)." "Express / Driving Adapter"
                academicoController = component "AcademicoController" "Gerencia usuários, turmas e matrículas (RF03 a RF07). No RF09, GET /turmas lista as turmas com matrícula ativa do aluno." "Express / Driving Adapter"
                avaliacaoController = component "AvaliacaoController" "POST /notas, PUT /notas/:id e GET /boletim para lançamento de notas e consulta de boletim (RF08, RF10)." "Express / Driving Adapter"

                # Faixas 2 e 3: Núcleo Hexagonal (Casos de Uso, Domínio e Portas)
                group "Núcleo Hexagonal (Casos de Uso, Domínio e Portas)" {
                    securityComponent = component "Security & Auth Core" "Portas AutenticarUsuarioPort e ValidarTokenPort; valida credenciais, token e perfil de acesso com a entidade Usuario." "Input Ports / Use Cases" "Core"
                    academicoCore = component "Gestão Acadêmica Core" "Portas CadastrarUsuarioPort, ListarUsuariosPort, CriarTurmaPort, ConsultarTurmasPort, ListarTurmasProfessorPort, MatricularAlunoPort e ListarMatriculasPort; entidades Usuario, Turma e Matricula (RN03)." "Input Ports / Domain" "Core"
                    avaliacaoCore = component "Avaliação e Notas Core" "Portas LancarNotaPort e ConsultarBoletimPort; entidade Nota e objeto de valor Boletim e regras RN01, RN02, RN04 e RN05." "Input Ports / Domain" "Core"

                    authServicePort = component "AuthServicePort" "Contrato para hash de senha (bcrypt) e emissão/validação de token JWT." "Output Port (Interface)" "Core"
                    usuarioRepoPort = component "UsuarioRepoPort" "Contrato de busca e persistência de Usuario, Aluno e Professor." "Output Port (Interface)" "Core"
                    turmaRepoPort = component "TurmaRepoPort" "Contrato de busca e persistência de Turma." "Output Port (Interface)" "Core"
                    matriculaRepoPort = component "MatriculaRepoPort" "Contrato de busca e persistência de Matricula." "Output Port (Interface)" "Core"
                    notaRepoPort = component "NotaRepoPort" "Contrato de busca e persistência de Nota." "Output Port (Interface)" "Core"
                }

                # Faixa 4: Driven Side (Adaptadores de Saída / Infraestrutura)
                authAdapter = component "JwtBcryptAuthAdapter" "Implementa AuthServicePort com jsonwebtoken (JWT) e bcryptjs." "Driven Adapter / Security"
                usuarioRepository = component "UsuarioRepositoryAdapter" "Implementa UsuarioRepoPort com persistência relacional SQL." "Driven Adapter / SQL"
                turmaRepository = component "TurmaRepositoryAdapter" "Implementa TurmaRepoPort com persistência relacional SQL." "Driven Adapter / SQL"
                matriculaRepository = component "MatriculaRepositoryAdapter" "Implementa MatriculaRepoPort com persistência relacional SQL." "Driven Adapter / SQL"
                notaRepository = component "NotaRepositoryAdapter" "Implementa NotaRepoPort com persistência relacional SQL." "Driven Adapter / SQL"
            }

            database = container "Banco de Dados" "Armazena dados cadastrais de usuários, turmas, matrículas e notas." "PostgreSQL / SQLite" "Database"
        }

        # Relacionamentos Nível 1 e 2
        aluno -> webApp "Acessa para consultar notas e turmas" "HTTPS"
        professor -> webApp "Acessa para consultar suas turmas e lançar notas" "HTTPS"
        admin -> webApp "Acessa para administrar cadastros, turmas e matrículas" "HTTPS"
        webApp -> apiBackend "Realiza requisições de casos de uso (Portas de Entrada)" "JSON / HTTPS (REST)"
        apiBackend -> database "Lê e persiste dados acadêmicos (Adaptador de Saída)" "SQL"

        # Relacionamentos Nível 3: Frontend -> Driving Adapters
        webApp -> authController "POST /auth/login" "JSON / HTTPS"
        webApp -> academicoController "/usuarios, /turmas, /professores/me/turmas, /matriculas" "JSON / HTTPS"
        webApp -> avaliacaoController "POST /notas · PUT /notas/:id · GET /boletim" "JSON / HTTPS"

        # Driving Adapters -> Core (Input Ports)
        authController -> securityComponent "Aciona Input Ports"
        academicoController -> academicoCore "Aciona Input Ports"
        avaliacaoController -> avaliacaoCore "Aciona Input Ports"

        # Core -> Output Ports (Interfaces do Núcleo)
        securityComponent -> authServicePort "Hash e JWT"
        securityComponent -> usuarioRepoPort "Busca usuário"
        academicoCore -> authServicePort "Hash senha"
        academicoCore -> usuarioRepoPort "Usuários"
        academicoCore -> turmaRepoPort "Turmas"
        academicoCore -> matriculaRepoPort "Matrículas"
        academicoCore -> notaRepoPort "Notas das turmas (RF07)"
        avaliacaoCore -> turmaRepoPort "Titular e turmas do aluno"
        avaliacaoCore -> matriculaRepoPort "Matrícula ativa"
        avaliacaoCore -> notaRepoPort "Notas e boletim"

        # Output Ports -> Driven Adapters (em runtime, via Inversão de Dependência)
        authServicePort -> authAdapter "Implementação injetada em execução"
        usuarioRepoPort -> usuarioRepository "Implementação injetada em execução"
        turmaRepoPort -> turmaRepository "Implementação injetada em execução"
        matriculaRepoPort -> matriculaRepository "Implementação injetada em execução"
        notaRepoPort -> notaRepository "Implementação injetada em execução"

        # Driven Adapters -> Banco de Dados
        usuarioRepository -> database "Lê e grava usuários" "SQL"
        turmaRepository -> database "Lê e grava turmas" "SQL"
        matriculaRepository -> database "Lê e grava matrículas" "SQL"
        notaRepository -> database "Lê e grava notas" "SQL"
    }

    views {
        properties {
            "structurizr.metadata" "false"
        }

        systemContext sistemaEscolar "SystemContext" {
            include *
            autoLayout lr
        }

        container sistemaEscolar "Containers" {
            include *
            autoLayout lr
        }

        component apiBackend "Components" {
            include *
            autoLayout lr 220 140
        }

        # ------------------------------------------------------------
        # Nível 4 (C4) - Abre dentro do próprio Structurizr Local
        # (Para usar no Playground Web, utilize docs/workspace-web.dsl)
        # ------------------------------------------------------------
        image authController "CodeAuthController" {
            image "img/code/auth-controller.svg"
            title "Code View: Sistema de Gestão Escolar - Autenticação HTTP"
        }

        image academicoController "CodeAcademicoController" {
            image "img/code/academico-controller.svg"
            title "Code View: Sistema de Gestão Escolar - AcademicoController"
        }

        image avaliacaoController "CodeAvaliacaoController" {
            image "img/code/avaliacao-controller.svg"
            title "Code View: Sistema de Gestão Escolar - AvaliacaoController"
        }

        image securityComponent "CodeSecurityAuthCore" {
            image "img/code/security-auth-core.svg"
            title "Code View: Sistema de Gestão Escolar - Security & Auth Core"
        }

        image academicoCore "CodeGestaoAcademicaCore" {
            image "img/code/gestao-academica-core.svg"
            title "Code View: Sistema de Gestão Escolar - Gestão Acadêmica Core"
        }

        image avaliacaoCore "CodeAvaliacaoNotasCore" {
            image "img/code/avaliacao-notas-core.svg"
            title "Code View: Sistema de Gestão Escolar - Avaliação e Notas Core"
        }

        image authServicePort "CodeAuthServicePort" {
            image "img/code/auth-service-port.svg"
            title "Code View: Sistema de Gestão Escolar - AuthServicePort"
        }

        image usuarioRepoPort "CodeUsuarioRepoPort" {
            image "img/code/usuario-repo-port.svg"
            title "Code View: Sistema de Gestão Escolar - UsuarioRepoPort"
        }

        image turmaRepoPort "CodeTurmaRepoPort" {
            image "img/code/turma-repo-port.svg"
            title "Code View: Sistema de Gestão Escolar - TurmaRepoPort"
        }

        image matriculaRepoPort "CodeMatriculaRepoPort" {
            image "img/code/matricula-repo-port.svg"
            title "Code View: Sistema de Gestão Escolar - MatriculaRepoPort"
        }

        image notaRepoPort "CodeNotaRepoPort" {
            image "img/code/nota-repo-port.svg"
            title "Code View: Sistema de Gestão Escolar - NotaRepoPort"
        }

        image authAdapter "CodeJwtBcryptAuthAdapter" {
            image "img/code/jwt-bcrypt-auth-adapter.svg"
            title "Code View: Sistema de Gestão Escolar - JwtBcryptAuthAdapter"
        }

        image usuarioRepository "CodeUsuarioRepositoryAdapter" {
            image "img/code/usuario-repository-adapter.svg"
            title "Code View: Sistema de Gestão Escolar - UsuarioRepositoryAdapter"
        }

        image turmaRepository "CodeTurmaRepositoryAdapter" {
            image "img/code/turma-repository-adapter.svg"
            title "Code View: Sistema de Gestão Escolar - TurmaRepositoryAdapter"
        }

        image matriculaRepository "CodeMatriculaRepositoryAdapter" {
            image "img/code/matricula-repository-adapter.svg"
            title "Code View: Sistema de Gestão Escolar - MatriculaRepositoryAdapter"
        }

        image notaRepository "CodeNotaRepositoryAdapter" {
            image "img/code/nota-repository-adapter.svg"
            title "Code View: Sistema de Gestão Escolar - NotaRepositoryAdapter"
        }

        styles {
            element "Person" {
                shape Person
                background #ffffff
                stroke #08427b
                color #08427b
            }
            element "Software System" {
                background #ffffff
                stroke #1168bd
                color #1168bd
            }
            element "Container" {
                background #ffffff
                stroke #438dd5
                color #1168bd
            }
            element "Component" {
                shape Component
                width 620
                height 360
                background #ffffff
                stroke #438dd5
                color #1168bd
            }
            element "Core" {
                shape Component
                background #f8fbff
                stroke #1168bd
                color #0b4f8a
            }
            element "Web Browser" {
                shape WebBrowser
                background #ffffff
                stroke #438dd5
                color #1168bd
            }
            element "Database" {
                shape Cylinder
                background #ffffff
                stroke #438dd5
                color #1168bd
            }
            relationship "Relationship" {
                color #707070
                dashed true
            }
        }
    }
}
