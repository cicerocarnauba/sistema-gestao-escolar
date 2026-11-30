workspace "Sistema de Gestão Escolar" "Arquitetura Hexagonal - Modelo C4 (Equipe 5)" {

    model {
        aluno = person "Aluno" "Consulta turmas matriculadas e visualiza o boletim acadêmico."
        professor = person "Professor" "Consulta suas turmas vinculadas e lança ou edita notas dos alunos."
        admin = person "Administrador" "Gerencia cadastros de alunos, professores, turmas e matrículas."

        sistemaEscolar = softwareSystem "Sistema de Gestão Escolar" "Aplicação web para gerenciamento acadêmico de alunos, turmas e notas." {

            webApp = container "Aplicação Web (Frontend)" "Interface web responsiva para acesso diferenciado de alunos, professores e administradores." "React / TypeScript (SPA)" "Web Browser"

            apiBackend = container "API de Gestão Escolar (Backend)" "Implementa os casos de uso e regras de negócio acadêmicas seguindo a Arquitetura Hexagonal (Ports and Adapters)." "Node.js / TypeScript (REST API)" {

                # Faixa 1: Driving Side (Adaptadores de Entrada REST)
                authController = component "AuthController" "POST /auth/login e middleware RBAC/JWT para autenticação e autorização por perfil (RF01, RF02)." "Express / Driving Adapter" {
                    url "https://kroki.io/plantuml/svg/eNqdVW1PE0EQ_n6_YlK_lIhAMRpzaRpetCJRaCjqBzVkejctm253jt09Chh_jT_FP-bscZTtC2CcJm2688zMM8_M3u04j9aXE5048uCoQIueLRg2lHguwDMM2HueQK4sZV6xSdxYmQCcwACz8chyafJ91hL2rFtZhHDnmPNUmREMUTuKPHmhoPVmKz6hIZbad9n4I5wQNPpoXJ-sGjZWo_rqhqC1HTkLIYQj6vtrTTBknZNd9u49yfoOyFYS1KCXlS2DKiJVvYHUi_yZRueerlXBDgil0j-CH6eF1vL0UWdgXAO2K4sAhv0KfXbDZxEVs3hdWZLUmkBjt_Tn-1LHstZkG4AOivHoDOX4LJudw88ExJTxZIeYEUgYGa8ytJ9diVZxj62vUcGeA11RVsrSNoVL6dPliA_hfA1S6FmeKEftJcRx6QXSqZL-ShYYfEGtcrSnPCbzcHEf3Ck4b2W1Q7FbPF5rxjxOXA0M5tWIUr4AXGQH6WoVIhqaR8o0LV2kcEIXJTm_DpZc-OcKNo7WwdCViHMk393SVNc2luSSVd5ZTfOTynNNU7Q0R_MykkUSLaoUkbtv6H8YBmZzgquRsj2ZjXLNovpJJZE8U4y-hupcf_sRAusyB2iEvl3u7WPQrAa9PT2eG6vKA-OhcM5lme_GGgEcmXOcd6xKftvaYnZfa7aUtZwNvB6zZCgnLPFxhYXd2djoPHBLUsBMVERonnS3WmsPBS8KkdazhYxtwU9E3Xco_ciTWSJvEA77x0ezwGiBQuDSfZrV2yPBWDj8elox3l5LpOMMi7AK8N20nTzd09arTnvQ2edcbqaiaQp95TxNUF4D8F46-POb4Z3LWKOVLZ0n3t4cdNqbIU0n2SGTh9fcX5aIUQo="
                }
                academicoController = component "AcademicoController" "POST/GET /usuarios, POST/GET /turmas, GET /professores/me/turmas e POST/GET /matriculas para gestão acadêmica (RF03 a RF07, RF09)." "Express / Driving Adapter" {
                    url "https://kroki.io/plantuml/svg/eNrVWFFv2zYQftevOHgv6dbUTbt2g2B4zby67dA5QdztZRsKWjp7RCSeSlJN13a_Zj9lf2wnRlIoibGNwHsYA8SI7vjdx-Pdp3OeGSu0LfMsMmjBYCG0sKRBkcLIUgGWYEXWUg6p1JhYSSoyl1JVjjmsRHK50VSqdEYZb_ti7pbnYf4QKV1JtYG1yAx6lrSQcPLtQ_8JrkWZ2TkpuxA5wmgplFmilutR2GspPyKcPPKMBRMSG1zaPzOENWUp6qH1-52sG0fSDFA7PXZr6OSIuHgrjufZk0wYszuWc3uJgiPt6bydltCarrYaK8a1wyO3PAdFNpCf0-qn7-WzeOpWFNU5gdFpwgfKZUIzDqYpy1CPQBgoLjdvRWN7m7RG-BQBL6ks6rVIEGYiFcZqoX82pdCSzknb2qlaXwF-wKTk6j1iUqWNBxteVY_vg6FMJtIKBo5hefPHaWlRWclU6B7EcK4plwYn9eYLNGVOZ6VljKkL-lfUI_haVr1T-5vb6a1lxmc8510y4zjuEz4DZxfXUmF6CIq__n4LyZmWQr8pdS525691vVvm3NY98sYFYbh_61g7Exf3N8zd462Rb03HT8JqmZSZ0KdZqXbXVM__bolpQfYop9Z3S17uGv4HtCJjORY7knTNpL4dTWs0hvTtdIrG5VUaAzcga_3daqeNFeTnlA8CsuKxOoakJwIQB4XE25F12pj9h33t47dNAnGvuXyvbsVCHCr6AYdexlsqgZvw9ubdEoU4VOSDWDd11obplp530wUZW6fjSOO7GC7wXYmGG0Gjqf4yBZ8O74PCD9wzC_49L5UbFfw7fk8ynXqwG2xQzSFhK7YuYwfmen0L_wloe7WHzkN7pQemfVMqhwHutPhAzTuyI1NoVMZ7mlAqNxSypNIkssikEiFrwcMlpfQarXwf3O6J21bzgnL8rusxPFRP4P6n57r2EJW0VOLhNMYdr5Ftz4vnRKcwC_7smLui3oPYIzGKeYWeYy54ugoYWpkMXlLotfLgwTQ8hHIFny3fwLhs3hlHF_OHj-9tBQoMizG8eN5HebodpTfNNUTs9VumAvh6B0Bg9qp5NCDadR7Lh66qiGewfQ4WGhZq3LaU0Ixz9Ll-sx05NKs1J85vXl8V0pN9OPZGq5peH2m8-xaGAsUlxQ0nMvlRwI_Ls8Xu7X0p6CP4CQpuOD6ewujL0bB34qY125OlZCKu80QUlQLDb2pi-HtzfPJkOllNZ5Qi_CLxisc0ThP3D3_Bhhes5v_8TfDcJMQXwGND4DST8Wo6GVdY0-gZqrT6L8K_1aRuXw=="
                }
                avaliacaoController = component "AvaliacaoController" "POST/PUT /notas e GET /boletim para lançamento de notas e consulta de boletim (RF08, RF10)." "Express / Driving Adapter" {
                    url "https://kroki.io/plantuml/svg/eNrNVs1u00AQvucpRuWSitIkRSBkRaGloqUItRUpcICqmngnYdX1jru7bqHA0_AQ3OHFGLtO2SQmLVIPbKTI9vftzDc_O_amD-hCkZmWpwCecnQY2IFlS63AOQSGEYfAGSjtKA2abcufalsSMxhhejpxXFi1zUa23dupVsTwH1HxhbYTGKPxFCEq19B70o2f0BgLE3bYhn3MCFaGaP2QnB6vNLOG-pKgtxGBuQjCCQ3DZ0MwZqPILaLPblQ9JbITAzXpYbUWSZWQyt9I_EV4atD7m31VtBeE4umW5OWy0Dm-WAqWimvCRrUiguXQkJ-t8jfPilU8rlarVecEVrbO0WhMkbfFmWNjyK0AeshPJyc4xU7SaxC-tECWtoHcGFOCV2hTdPsc8JBdqOFy3Qf6RGkhfdsWOUVIIupe-WANPBud6oBiLIHhn5utIpANOpWWXIUEDh1n2lO_3HlQBNk6qLx8a81pkRi8tBy6Z2wo6OzvitAUlvdUAj44afp_lrIXKKudXCl6fzyjqao_NCQ3kvMAzHVCIJlLZMRK56ISblOgUZg5-1Aaajs6S-A1nRXkJd2OfHnnc9lNa2DpkxRlX_53CltNjDjCc9ZqENss7tzkhEKt_26szuR-rtlm2sCWT9VTmJY_DtPxmLxnFxV-TzUxQ-EybIbq7mqEpi3RBAomhzQBW2QjGYgLMf05ADPh6P9F38KpmJG5RFDKSk_4qCQ0wUr7VOdG20Y0lzcPK34lbs8bZZfl9gKU6ZOuKjJ-fxzBGSmN11HBV7kwJsK9DkWdkWF9uSVtQZk0R5yDptO-vj6Yn5DSuQfDI-hcqfr5Aw7fTO86iZSy_Xqn-2R1qcXGOZfA7nMxNKqHhJjpdVdvKezqiCSQCQFB-t6hQmi_fHck8Y9YfV5uKOpLSb-UQ2iXCC-HB_vQ3uj2OhvdG6Qsdk6TITEiuU4xL2cAfLB9Lx8WSe_RoD8abLMieKvpoqySF3MoXyCwK_Pk13eG5z5lg06maYOCfmc06HdKW4PWJllVfmb9BngOELs="
                }

                # Faixas 2 e 3: Núcleo Hexagonal (Casos de Uso, Domínio e Portas)
                group "Núcleo Hexagonal (Casos de Uso, Domínio e Portas)" {
                    securityComponent = component "Security & Auth Core" "Portas AutenticarUsuarioPort e ValidarTokenPort; valida credenciais, token e perfil de acesso com a entidade Usuario." "Input Ports / Use Cases" "Core" {
                        url "https://kroki.io/plantuml/svg/eNq1Vl1v0zAUfc-vuBoSGkLdFwKhqKo2ysomwVq1lCek6Ta5ba0mdmQ7Gxvi1_DE79gf49pJt2RNWxjCfWl8j8899_g68bGxqG2eJoEhC4Yy1GiVBqkkBVZlYBVMlLUqhVhoiqxQMjALIR0whQlGi5lWuYy7KuFlz3p-VBBmjrG6FnIGU0wMVSJxJuDw7UF1hqaYJ7anpL3AlGBnhNKMSIvpTjNqJG4JDo8qwYwF4YxG9iYhmKokJr0afbdV9RKoNBOUoFd-rIK8EJ9vwvkq8ShBY7bn8rAzQs70h-DNslBrdb0x6BSXgCM_KgCpbIM_J-73GFVV8caPICg94a2jKNfC3sBzOMntHLpK0w6ggWwxuzRl8BI5dBlxCL4HwENIS3qKEblFJK2IUI9NjlqogdK2RLnxEugbs3D37rKo3IarK87d_AsIYaBVKgy1VxD93DKk40l_BI8UfMFExKg_qwXJ9cmtC4dgrOYed8kKPN4kCuMqsd-5VZFjQ100BCLNEko5ZraW3oK8mB9Spjjj-OHJISs4Zy-fnyvB5XiDlk813P-ysqi4amNDsRtcfoL-f90NX2dto0XsEFPGxNznS-oKwJCcYz2wOUfhVC2Jl91EXm50dZNNnpYUq7kaQI-KaUoiVUpN85SiSJoCKfJMlCfYFMz4-PhlA_9nVWR1S2rqTD75KxlbM5V21FqqyYLWGgta63K3NlnQKlriDM28KdikuqxHGZOLYnq3gC1RrpUnSiWEslomyTwtEZUiT95_Or-4fxoM-73T0ag_fIh_HF_0qzRrX0p7e511ZyQEvg3QhJ5AUDZmCJlWcX67nWF8fwqu_NsCIk18LCOBwgCVjnqappeNY6j1XMhXiEjF_lDz8pJzd9g7OHrhWWroVquztDiEiL-cd79Sj1qqqgGKPQzY2Agzd1mCr7Jt-JoSHr7utCedror5yyLoOoSRMJb7i8XABzL27qeCUxOpBDV3SdPns70_6bT3HVknOCYZu1vbb9LKIo4="
                    }
                    academicoCore = component "Gestão Acadêmica Core" "Portas CadastrarUsuarioPort, ListarUsuariosPort, CriarTurmaPort, ConsultarTurmasPort, ListarTurmasProfessorPort, MatricularAlunoPort e ListarMatriculasPort; entidades Usuario, Turma e Matricula (RN03)." "Input Ports / Domain" "Core" {
                        url "https://kroki.io/plantuml/svg/eNrFWF9v20YMf_enILwXZ42bpMW6zTCMem6yFsg_xMletiGgJdo5RLoT7k7O1nafZm8D-inyxcY7SbZsS7YbJI0M2JZIHskfeT8e9NZY1DaNo4YhC4YS1GiVBqkkNaxKwCoYKWtVDKHQFFihZMPcCukUYxhhcDvRKpXhQEVs9t2Rv0oa5gZDdSfkBMYYGSpJwkTAwU_75Sc0xjSyR0raU4wJmkOUZkhajJvVWkPxkeDgVUmYcEA4oaH9OyIYqygkvSr9ZWPUhaLSvECu9Npfq0o-EO9vxP5K8iBCYzb78mrvCdnTlsrrw0Kt1d1aoYs4V3jlr5KCVLYCn777LGuVo3jjr0YjxwSav5Kx9_8q6AcY3v8XiwBhoDQ1AQ0kt5PrCctRXSOLyUmvA5bCpwbwJaQlPcaAYIAhGqtRX5kUtVDnSttcyV0vgP6iIOUWbnFkqe2sGHxwj3fBqEgEwiIv3IHh_KafWpKW3YdqBzpwrlUsDHVz4wsyaazOUstr9LzTfxpLAR4Lt4FyfVMf3lhEVqtzthIR-_G_8BkYYhoLSeFjhPj7nzVBDrRAfZnqGDfjN1N9GHLedAvcBkoa3sS5r43AdZYNjvzjtZ5r4ThBq0WQRqj7USo399SS_sOAmS2yRTvlmGg1JmOUrg8wKVQ-hB3gtmeafVjFZr42QJfFN8tlTd0eCs87shjxzMDKSDz9rWzyK0MDNAQiTiKKeXmziTjakBb7J1EcxtX8zmmW9DC1NzyCpoKz70B_freg91xElOGxSEIVaKxlqW2xeF42yys_o6eqmtfRXBtsRg4-v8vi_1KlvxqFb0KZed6L7FeV_FpCfSIEHo2cy328xH617byeJbfLOC5oJ9c7Kd8_CJ22OxsVy53mf-vw-0b8XUZ3zt21wNbS-9fh9SQd95RjZWnOV-Cz_uSwfYs8bms-w4klAyxPcAECEULRygt7Iqaq5xQjT44KwSz7KqEheYPv0dxUCZNsGhVjqYRSooxJRfa4lSwML5f3SKmIUK6m6Su0RZKBCsVEVUlCYQKRREJiTcRCheqYrJhWmpdoYlX8Yi4-vBTWFb2KV9ZmOCv1Flmi76hKkW_rahFybrgUQhZ9wOMzxMOYhe_QUrmrmYz6zq61U2lJMiDNJywvnioRlhOrOyO-fNmb9W3HOwe_R2APZiTqF6g-VC2Z53Mv87hyNnHKWfPkngimQnqcbVapzLB6uJet_aBF7mBd9Hfr4mj_zS7w9887pXhrhudCJLm7IobdrKTG14h_yE8w4z38WF57dXS4ZU9KOzVyen7v3n_xiryYodTA9P6Ly1sZv1wN0S6vNkHt6ImPlcxUIYbEIZ3uv85CyrJpft-EdrsHzYNmqSyW4iI5aJ1fnB0dDodnFzuLvmtsiwK1-sdXp2frbAo8c4sGN16AiXtBBn_IrhEfqXPwQ6876g0Uh_6boDtmXQaIOQ_4QfGC5NAEygXahppXJt29Ua-759brNd6SDN3Luv8BuDKOEA=="
                    }
                    avaliacaoCore = component "Avaliação e Notas Core" "Portas LancarNotaPort e ConsultarBoletimPort; entidade Nota e objeto de valor Boletim e regras RN01, RN02, RN04 e RN05." "Input Ports / Domain" "Core" {
                        url "https://kroki.io/plantuml/svg/eNrFVs1uGzcQvuspBu5FQa0kdpOiWAibKIqTCKhlQ0p9SQOD2h25jLmcBcmVm6R5mh6CHvoUerEOqV2bslayc0kpQOByvpn55me589w6YVxVqI5FBxZLYYQjA5o0dhyV4Ahm5BwVkEuDmZOkO_ZSag8sYCayywtDlc6HpFjth1dhRQj7h8jpSuoLmAtlMZLkpYSDXx7HJzgXlXKvSLuxKBD2pkLbKRo532tHTeUnhIPDSFgyIXGBU_dRIcxJ5Wg2pS_uZN0AybCBGvRTWJugQCT4m7G_SJ4pYe3dvgLsDQr2dE_wblrCGLraKfSMa8BhWBFAk2vJz8D_bqNiFj-H1enUOYG9wUIoKZZfl38TIIzJCQtDMrgHvCkvL85FAGSCzrUXnmcshM8d4CW1QzMXGcKvQmfCeO1TMq4W-_Uj4J-YVdy8XeZUuSSCjvzBPlhSMpNOsLEEpjcPg8qhdjLjvnwACZwaKqTFvtc8qRyrpsHLl84tLkPSlvtOmBek0MliOyOhKk2jPAHrDHf-N1MZOSxqJytG796vcQpNEAX8m8WhsAiyKBUWbNFuT1zP105MsCR2OK63HhMhXGWKBvK22d_CFIJjyyrV4I7j5zXsdyvVKi23y9SSnDsq-S3B3S9Zd6X8f-ydUIG1NvZkR_kzaChEotLQHK0lEzkf5W3IkJV2UR1hq6i5E9qELOObJgFdFTO-1Tdi8tGsVVG2-Ohtd9_bTrq3i1mvjVkdj6tY7ZMwZx7R1bSgsGugvnALknmbSvfa5U0v3MfAZ_6ic2W-eFYyb1wv7quVCeUbvXk1VopoEzD8hSKtPtY23r33VmrUBG1V0GZJajH0-2ymQqDZBx4h0nSt33a0SvgyQIvvCFNgLsV18uEv3igVya3kjK4KN623A-5bLLh7dyWgW_OKs89skrb448iR5ZueooiPjs8H45eD46Px25Prw8Hp5ORs8PLmYHIUn9S2N6_8hw_TjZfZ5yvDGe5QCe9KAkro5VcBVAEnkU-6k_Hjg33g_8Pw_-RBsLHtSvWWmhInTeKg5Hch5A4ynhr9Vbr8Nwg4v4uVj6cru41uxKgxUiz_8WXFVfnCGLGm0uulLUlO_HAoeXLlfGWi9MMq_K77lsfE5OBp2p-lQ8oRziRe-W6wfFcKVoHXaJ0fVI5sRlx6fqW3jS_9R7O0_8gbTDvPUed-cv4PewarLQ=="
                    }

                    authServicePort = component "AuthServicePort" "Contrato para hash de senha (bcrypt) e emissão/validação de token JWT." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqNVMFu00AQvfsrRuFSBGlJEQhZkdVQGooEiVUDJ6RobE-SVewda3fdqCC-hhPf0R9jd5OUjRtaxpLtnffezPOstWfaoDJtXUWaDGhqUKFhBZIlRYYbMAw5G8M1lEJRYQTLSK-EdMQacixWC8WtLM-5srInYx8BQy-x5LWQC5hjpSlAykbA4M2LMENzbCszZmkmWBP0MpQ6IyXmvcOsTHwnGJwGYGMN4YIyc1MRzLkqSd1H3z7qekdkZQtsSS993Cd5I75fbvsFeFGh1o_38rRLQtvpP8kP20KleP0g6BxvCac-AoJkc2A-I3d1WaGL1z6iaDsT6I1as7Rbdy0KSlmZHqCGZrWYoc3P9AaYNRaBHxHYENKQmmNB0FFucRfPYEEK1SVqS5BLPNLunrYKY9BG2Z_sKcSQKq6FpuEmkwTqgmtnX_1D_Bx8ypU_VC9nrghl0rXzmVckjxq8qRjLGPwy3aycfFMoEF27H1oUO6Fx97BfWMDLfkb-4bd-D90bjW7zQ92oRlEdAho7bo-k_iXsRLKtt-mgxejdpw-Tu1V6NR1fZNn06i_-8ctkGpbpbuTxcbJvP7buhCGgu5l43R6n3092VmK7gdLc_q4j26DAxp1F8E0OtT0F4sGrZJgn51wSfBW0jiET2tiPt8cFvCdtbn8xXOiCK1TQ71obnuTJ8MTVSaIzkqU7D_8ANeWxJQ=="
                    }
                    usuarioRepoPort = component "UsuarioRepoPort" "Contrato de busca e persistência de Usuario, Aluno e Professor." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqVVNtu00AQffdXjMJLEKIlRSBkRaFQtZQHoCKCF0DR2B4nq6x3rJ11I25fw6fwY4wdG61Sq4Xxg5M558zMWdtzKgF9aCqbCAUQqtFjYA-OHSWBawgMGYfAFRTGUx4Mu0S2xrXECjLMt2vPjSvO2Krs3kUXEUM2WPDOuDWUaIUipKgNzJ49ijNUYmPDBbvwFiuCyRKdLMmbcjLOWppvBLOTCKx1IFzTMny1BCXbgvxN9OWdUw9E9lqgJz3u4iapG6Trl2m_CM8titzdq6NdEmqnfyTfPhZ6z7tbwXbinnDSRURwHEbO50V7HbLiKZ52kST9mcDkgzToDb-nmq_YhwmgQL1dr5p9fuUVWNWKwPcENIwL5EvMCQ6UPd7GAxC01-infZF04N6HFK48V0Zofs2mWESSrJEcvVZ6XUxNkYIEr29jrOiLwA9wjbWj2vMKjX3XvEEV541FrUQumNLk-nb7_ytqTfvNTWu1a-xzVXQ_RrSfvuxlP5Pu1j36wXF0Kg_BFDCMEGUd6yc0kqfWyxhQDe7GQCG3wUuUzRi49wKDl8hszSKN2ad7y7HjjNkSutjm4eM_Olr8NZ22nUTPj4BAt1GjfzFRYY51u5ngs5uL7oR09mQxzxZnXBB8NLRLYdmKKtTlAa9Iwu9fDOeSs0Wv4x-0nB9ni_lxW2eRnJIr2u34B2Cut_0="
                    }
                    turmaRepoPort = component "TurmaRepoPort" "Contrato de busca e persistência de Turma." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqVVMFu00AQvfsrRuESBLSkCISsKGqpKFQCVJGKS6miiXcSVtnsWDvrRC3wNXwKP8Z44wiHpG0YH2zNe_PmaXa8xxIxxGruMqEIQiUGjBzAs6cscgmRYcwx8hyMDVREyz6TmfU1cQ5jLGbTwJU3p-y07NFZihZDvqHhpfVTmKATaiGmtNB7_bydoQlWLp6xj59wTtAZopchBTvp7GYN7S1B76gFlmoIpzSMN45gws5Q2EbfPOh6TeSgAg3pRYptUjKS-o21XwsvHIo83CvR3hNqpz3J99vCEHh5L1g7bghHKVoEz3HHfE7q519W28WrFFnWzAQ6l1WY42cq-YJD7AAKlLPpKNbZUdD0qNQ8fM9Aw_pIYYIFwUZVg9bxBATdAkM3CeQr3mPI4SLw3Ar1F2zNoEUfV1JgUJVz07UmB4lBd7BdkSTgB_jKuZ2Vp2zslLtFeq0VnkKp-8iGP1C0C_4fYWfrfy1ZEvUkOQQ9dPbuphG5ut6SubreVrhkg9Ldi6rNlDMhEQ7dcv11fvc87hA5cZXnj6g1ReXUcxfrxB46P7P0Slu7OrTWoT4Da2At0cquJr4LMVYKWzrrcRe6cTI7CX8nsAk3Nje37-Bg0FjOa2nRYRCQuvOi1w9mWlRgWV-I8NX3Ra-ivPdy0B8PdHEIvlha5jCsi1RBE-9I4u9fDG-lYIdB7Wy06x-OB_3DWmWQHZM39ZX8B8vX4FI="
                    }
                    matriculaRepoPort = component "MatriculaRepoPort" "Contrato de busca e persistência de Matricula." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqdVMGO0zAQvecrRuVSBOzSRSAUVdGWpQscQCu64gKomsTTYtXxRLbTigW-hk_hx7BNurU2Vbdickjk9-bNG9uZc-vQuLZWmSUHlho06NiAZk2Z4wYcQ8nOcQ1CGqqcZJ3ZldSBWEOJ1WppuNXigpVPe3AZI2HYbyh4I_USFqgsJYhoJIxePk1XaIGtcpes3QesCQYz1HZGRi4G-1kzeUMwOkvAxhvCJc3cd0WwYCXI9NFX97reEtl4gY70LEafFI3EeqWvl-CVQmvvrxVpbwl9pSPJh22hMbw5CAbHHeEsRkLQ7PbszyQ8d1mpixcxsqzbExi8R2dk1Sr8SA1fsXEDQAvNajmvt8jceGjeeAx-ZOBDakdmgRVBL7tjhHgEFtUazfBWKN_xH0IOV4ZraWm8ZimKJA1di0re_Edm2doKjfcxUa3m6XVrahxi-H4ncrBeQS8fgwvLu4VU8LYK_ATdKpWKKxn-QS_-T_YYlc9f9wpEd3d9HS1wzQLt8CD9VxZf8RLudi45mycgBWwrJ6udp31Q1-_eLCfX6IGSWRHqxHFlJAqc1h58jY4ShHwrk5AXO-lnkq7IGH8HAhzOOW2sf-1OToqk0RwaMtbvFgFBxdr6OYSZT66wCZMRvuix9TMpHz0vxmVxwYLgk6RNDrOQVKMfXvDGW_zzm2FqK1ZofJ-9suPTshifBqUiOyctwnz-CwX94UU="
                    }
                    notaRepoPort = component "NotaRepoPort" "Contrato de busca e persistência de Nota." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqNVM1u00AQvvspRuESBLSkCISsKGqpWsilqgjqBVA09k7CKusda3ediJY-DY_CizHrOmhpnTaTQ6z5fmY8u55jH9CFpjKZpwCeanQY2IFlS1ngGgJDwSFwBUo7KoNmm_mVtpFYQYHlaum4seqUjcienbeRMPwPVLzRdgkLNJ4SRNUaRu9fpxlaYGPCOdtwgRXBYIbWz8jpxaCfNdPXBKOjBKylIVzSLPw0BAs2itxD9MOTXW-J7MSgI71p4yGpbaStV0i9BC8Nev90rZb2iVAq7Ul-vC10jjePgrHjjnDURkKwHHrmcxJ_91lpF-_ayLJuJjC44ICfqeZLdmEA6KFeLeciw7mT7LyWNNxkIKFtILfAkiDVdGCMF-DRrNENozxvWc8hh0vHlfY0XrNWk4SMoUGjr_fmF40v0UnNqRpqlYMPTq5rqogO8AtsY0wqNDp-PCI8MY3lsy-Nq3CI8Xn6z-YlhJie7vT9-n235X2zPbV3jexZ9zZr_9p71Y4qGfwr0Aq2Bkm2a6sP6qr2qtZyLFgi94GCyTXKZcZVIZ9sz2leRYYc6Zrbpy01vlc80URyI3MIuryNplptleudqm4E_92-g4PJ3TRyqMl5GS0BQcnWy-rBTCQl1nEZwjc79rKG8tHbybiYnLIiuNK0yWEWRRXKvoKP5MOf3wxnvmSDTt43LTY-LCbjw2gyyY7JqriN_wLPwNk6"
                    }
                }

                # Faixa 4: Driven Side (Adaptadores de Saída / Infraestrutura)
                authAdapter = component "JwtBcryptAuthAdapter" "Implementa AuthServicePort com jsonwebtoken (JWT) e bcryptjs." "Driven Adapter / Security" {
                    url "https://kroki.io/plantuml/svg/eNrtVdtuE0EMfd-vsMJLEdDSIhCKolUvaik8oIggnpAi766TDpkdr2a8DQXxNXwKP4Znkoppu7R8AI60lznn2N6xPTkMgl761haBBAJ16FHYg2NHhXAHwlCxCLfQGE-1GHZFWBkXiS1UWK-WnnvXnLBV2aOzZBkjXGDDa-OWsEAbKEOazsD-6-f5Ci2wt3LGTt5jSzCaoQsz8mYxGmbNzDeC_YMM7DQhXNJMrizBgm1D_i56_GDW10T26mBLepHsLiklkuJVGi_Da4shPBwr0c4JNdI_ku9PC73n9b1gzHhLOEiWERzLwP4cxd9tVp7Fq2RFsd0TGL1by3Htrzo56uXiqMFOyI8AA3Sr5fzLWuZVQueo8Bw3OHwvQM04fV5gTRC1Wv9LU9OUvWzxaE9gSR79OQYluAvcCfE67T2OIYjXfnsMY5h6bk2gyWalzNQ1t_FL_F_ETyEtRfdD_ipmS-jK2-l85BW5nQ6vLGMzhvQ63bxF-cZRJrqMvW3qa6HEax4vd5BkP4p0S10AQ1sMpu0steQk3LN7z0ArMKPa68zfSSuBp187Hffw1g3hAa18iO0RFHV9W-mQ_S_Mn8Lk6I2eDX01FI1aNHYI6HQOEjJND3mkweLv7pY3g4914oJxCKTHZs1N-qhCXdQq0KMcPrtJ0EN0vP-ynFTlCTcEnwytxzAzQTQvlcEbCvLrJ8NpqNmi1wYYCj7Zq8rJXnRWFofkmvif8huxDCGE"
                }
                usuarioRepository = component "UsuarioRepositoryAdapter" "Implementa UsuarioRepoPort com persistência relacional SQL." "Driven Adapter / SQL" {
                    url "https://kroki.io/plantuml/svg/eNrlVdtu00AQffdXjMJDglBbUgRCUeS2lBYqcSkN8AIoGtsTZ9X1jtldN5Tbz_Ap_Bhjx6m2rZvCM5sHO3vOzByfGXt3nUfrq0JHjjw4KtGiZwuGDUWeS_AMCXvPBWTKUuoVm8idKlMTC0gwPc0tVybbZy1hdw6bFTDcHDNeKJPDDLWjAMlKBcPH98MdmmGl_SEb_woLgt4EjZuQVbNeN2uivhIMtwOwFEGY08Sfa4IZ64zsdfTJrapXRLaSoCU9aNZ1UiOkqZdIvQBPNTp3e62G9pxQKv0leb0stJYXa8FacUvYblZAMOw7_Nmrf1dZoYpHzYqi1hPovXMVWsUnVLJTMlHnexmWnmwP0EF5mk-rJWFqLxhTXFLgWwSylJH7GaYEQa5jtr7F63UPHOoztIM222jFvQsjOLZcKEfjM1ZZHIQklUvRSqajbKCyEThvZT7DiDYJfAdTad0Ze1Cg0q-rlyjBaaVRMpHxaqZSmXf7b0m1qt_CQSmPq_SORDQ3HbEfPi3DfkTNpRkGuMlpUEWpqRBVbo2DG5AlUugpekzQ0b5WEvC_-7s0psDyhBdv-UDq-vOBvDgXjy_7dXj773pPLtt5aWAzq86kOSPou89aeeqL4L60zueWXD90voF3guYEYJkfM-sarK8BoIzyk3ROBQ66e9Q5O7wINP4ElcHK4WDXsHyTO_apblUXUKya1wU6MnOcztHNu9Blry4jrfIb531jI4besHfV_BHQF0orjzB582J9hs3NOLRkVI8AKQRLuYyQ5UgkpEKVQxA-mrGT42c0fBiPk3ifM4L3imREJkIVS-Scgmfk_O9fDAcuZY2i8MbS460kHm_VCeNol0xWn8h_AHdRgqo="
                }
                turmaRepository = component "TurmaRepositoryAdapter" "Implementa TurmaRepoPort com persistência relacional SQL." "Driven Adapter / SQL" {
                    url "https://kroki.io/plantuml/svg/eNrtVttu00AQffdXjMJDgqAtKQIhKwothdJKBRVS8VKqaOydhFXXO2Z3nVBuP8On8GOMt0nrNklbXhGTh7X2nD0zmT0je8sHdKEqTOIpgKcSHQZ2YNlSEriEwJBxCFyA0o7yoNkm_lTbmlhAhvnp2HFl1Q4bOXZvN0aD4T-h4qm2Yxih8dRAVKmh--xRc4dGWJmwyza8xYKgNUDrB-T0qLWcNdBfCbqbDbCUgnBMg3BmCEZsFLlF9MWtVc-J7ERgRnocY5EUC4n5MsnXwHOD3t-eK9L2CCXTHck3l4XO8fRGsK54RtiM0SBYDkv6s13_rrOaVTyNkSSznkDrqHIFvqeSvRY_nW0rLAO5FqCH8nQ8DDU8dBf4EM8J8C0BCW3leYQ5wYXOIbswQ-t4AB7NBF0nKqXnvPuQwqHjQnvqTVirfoOeVT5HJyr7qqNVCj44cWXzRJSA72ArY5ae3GGlx9zJ4zJXeAilOJQVH1DQE_4bYaPr6YsleanJp-DEBmzN2Uzk-GRB5vhkUeGIFfrOnaiSTDgj8p5dp5w_7a_uxwqRbVNZfoNyJq-M1NzBeuMOOj-SuEQfw3KTgC5KQwXZ4Fde_xqoTFK8xIAZetoxWuj_zfFvmONy-q_e75XxV05PxCsptP1nowO1pYdtcVIYO_LtphUi_LzhlgZYjg-ZTQ3W6yqH8rSR-idoBfO_0tg9v_lliNI-16XRFpehM4cMTbTIUsb8KobXM89qXTFHa2t9aHVb17uYAn2hvAoIg3cHN51fX-9fNiCFAkvSCHGmEsmcC0s-B-Cj7Xl5EafdJ_1e1pc5IPigaZrCQAxBYm7ZeE0-_P7F8MrnbFBKW5Gzt5H1exu1XD_ZIqvqL5M_vfXa9Q=="
                }
                matriculaRepository = component "MatriculaRepositoryAdapter" "Implementa MatriculaRepoPort com persistência relacional SQL." "Driven Adapter / SQL" {
                    url "https://kroki.io/plantuml/svg/eNrtVk1v1DAQvedXjJbDFkFbtgiEolXaUlpAAlTYigug1SSeDVZtT7CdXVo-_gxnfkX_GE66bb3tNq04cWBySOT3_OZlxo6z5TxaX2uVOPLgqEKLni0YNpR4rsAz5Ow9axDSUuElm8QdStMQNeRYHJaWayN2WIVpd_baiBjuMwqeSVPCBJWjCBGVhMGTB_EITbBWfo-Nf4OaoDdC40Zk5aS3nDWSxwSDjQisgiEsaeSPFMGElSB7FX16o-szItsgMCc9bOMqqTXS5stDvggvFDp3c66W9oIwZLoludsWWsuzTrBxPCdstBERDPsl9dlursus2MXjNpJkXhPovUZvZVErfEcVOxnW1NG2wMqT7QE6qA7LsT6jjO05Z4ynJPiWQAhpwvMEC4IFvX22fs5o4h44VFO0K-eK6QX_LqSwb1lLR8MpS5FF09DXqOTxX8zMa1egDT62VW1496C2GleweX4pUnBBwZT3wTfDFwOx4HkW-A6mVioWV7LZlUH8VPY2Kh8-LRVo3V32dWuBAxboVjrpP5L21i5LuL7nIHWlSJPxrrOTqyDykO4ZeszR0Y6SYcr_Pv9jfV5sz8JGFFZOQ7tT6LsvSnrqh9fuh8XgS0uuH3eyhTejZkdgVe4zqwZs7l0LjWdR-p8gBZy9fTTa1mW8HGuLfg2GXk4xAKbWeThHLoDCyvCdGpPeXJw2N9mxD1ZXM-gNepdLmAJ9paL2CKO3r27SWFvLFiuQgsaKJEKzuk9-N8NJsFIEejiu4aMZunBQpoNH2TDPdlgQvJc0S2EUuk8aw4kKz8n5k18Mu65ghcFnh4Hhep4N1xvJLNkiI5q_hz-OuMAB"
                }
                notaRepository = component "NotaRepositoryAdapter" "Implementa NotaRepoPort com persistência relacional SQL." "Driven Adapter / SQL" {
                    url "https://kroki.io/plantuml/svg/eNrtVc1uEzEQvu9TjMIhQdCWgEAoikJLaaESqkpTcQEUze5OFqtez2J7E1p-XoZH4cUYb9Litps2J07MHtby982P5xvL286j9XWpE0ceHFVo0bMFw4YSzxV4hpS95xJyZSnzik3iTpUJxBJSzE4Ly7XJd1mL2739xiKG-4w5z5UpYIraUYTklYL-80fxDk2x1n6fjT_EkqAzRuPGZNW0084aq3OC_uMIrKQgLGjszzTBlHVO9ib68s6qL4hsJcCS9KSxm6SmkCZfKvkiPNPo3N25GtobQsm0Jvn2stBant8KhoqXhMeNRQTDvqU_O-G7zoqreNZYkix7Ap1D9nhMFTsl43S2k2PlyXYAHVSnxUT8cWIv4QkucPiWgJgysp5iRnAR5YitX4LBHoBDPUPbC3EGDes-DODIcqkcDWes8lFERl-jVudr89PaZWgl50HeU_kAnLcywLFHiADfwdRax45aheskjju6Nrx3UtsSexjWB5dhHoIP2wcr4374tDrk9WBr-i4KWTPvj6T5NZMGrTKCKitNJRnvVim0AXkq8V-hxxQd7Wol7P_6_Qv9Fu0vsTrm-QnvGa_8WU9u_aJvshkcwzJW---VuyrZlUuXWzUT9QfQdV-08tSVFnZlNnxhyXVjdRv4RTQAEVgVR8w6gOG_YuR4HmX-CSqHi2NHu00zJ-1Y06wVGM5knDBDbgMF43BGU5epPB5Ree13YWNjBJ1-53rfBkBfKatlzMbv3t7ivrk5ujzxIKhGCsFSIdJbTiRzJjx5dOGjGTp57gb9p6NhOtrlnOC9IlF1LFQqUd5FeE3O__7FsOcy1ii1tScdbqWj4VaINkq2yeTh-f8DyG-fpg=="
                }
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
        webApp -> avaliacaoController "POST/PUT /notas · GET /boletim" "JSON / HTTPS"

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
        authServicePort -> authAdapter "Implementado por (DIP)"
        usuarioRepoPort -> usuarioRepository "Implementado por (DIP)"
        turmaRepoPort -> turmaRepository "Implementado por (DIP)"
        matriculaRepoPort -> matriculaRepository "Implementado por (DIP)"
        notaRepoPort -> notaRepository "Implementado por (DIP)"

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
