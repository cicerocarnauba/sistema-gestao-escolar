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
                    url "https://kroki.io/plantuml/svg/eNqdVW1PE0EQ_n6_YlK_lIhAMRpzaRpetCLRQijqBzVkejctm253jt09Chh_jT_FP-bscZTtC2CcJr1055mZZ56Zve44j9aXE5048uCoQIueLRg2lHguwDMM2HueQK4sZV6xSdxYmQCcwACz8chyafJ91hL2rFtZhHDnmPNUmREMUTuKPHmhoPVmKz6hIZbad9n4Hk4IGn00rk9WDRurUX11Q9DajpyFEMIR9f21Jhiyzskue_eeZH0HZCsJatDLypZBFZGq3kDqRf5Mo3NP16pgB4RS6R_Bj9NCa3n6qDMwrgHblUUAw36FPrvhs4iKWbyuLElqTaCxW_rzfaljWWuyDUAHxXh0hnJ8ls3O4WcCYsp4skPMCCSMjFcZ2s-uRKv4mK2vUcGeA11RVsrSNoVL6dPliA_hfA1SOLY8UY7aS4ij0gukUyX9lSww-IJa5WhPeUzm4eI-uFNw3spqh2K3eLzWjHmcuBoYzKsRpXwBuMgO0tUqRDQ0j5RpWrpI4YQuSnJ-HSy58MsVbBytg6ErEacn393SVNc2luSSVd5ZTfOTynNNU7Q0R_MykkUSLaoUkbtv6H8YBmZzgquRsscyG-WaRfWQLsJTf_sR8HX2AzTC2i639DFIVYPenh7NTVPlgehQqOayw3fTjACOzDnOO1Ylv-1oMbuvpVrKWs7mXE9XMpQTlvi4wsLKbGx0HrgcKWAm4iE0T7pbrbWHgheFSOuRQsa24Cei7juUfuSFLJE3CIf9o94sMNqbELh0jWb19kgwFg6_nlaMt9cS6TjDImwAfDdtJy_1tPWq0x509jmXC6lomkJfOU8TlLc_vJcO_vxmeOcy1mhlOeeJtzcHnfZmSNNJdsjk4d_tL1ppTYw="
                }
                academicoController = component "AcademicoController" "POST/GET /usuarios, POST/GET /turmas e POST /matriculas para gestão acadêmica (RF03 a RF07, RF09)." "Express / Driving Adapter" {
                    url "https://kroki.io/plantuml/svg/eNqlVtty0zAQffdX7ISXFuiNQgueTNoSaCkDbacpvJROR7E3QVPZayS55TJ8DZ_Cj7FWnKDEalKoMuNxtEdnLzoreddYoW2ZqcigBYOF0MKShpxyjCwVYAn6ZC1lkEqNiZWUR-ZK5hUwg75IroaayjztkuJlD_bd8BDms0jpRuZDGAhl0LOkhYSN5-v-DA5Eqew-5fZIZAitnshND7UctMKonvyOsPHEMxYckBhiz35TCANSKeqm9eXCqMdA0kxQgzbdaIJcIM5fn_159kQJYxb7crA3KNjTHcHzwxJa081cYxVxDXjihgfIyQbqs1f9ZlF-FFtuRFFdE2jtJZxQJhPqsjNNSqFugTBQXA0vxdh2mUyM8CMCHjK3qAciQeiKVBirhf5gSqElnZC2NagajwC_YlKyepc4qNLGjQWH1fQyxHCiKZMG2_X8KZoyo-PSsrnj-H5GM77fyaotary53fNAKg7_hFdJtcOO3MsCl-cXtzjtain0WakzsTjVCbSRpJu9Q4q8LYa7qKZZmGM8u2DfTc_1fGum74XVMimV0HuqzBfv7Ay-kfPEHsjYNQwE1Oh5XIFkRjsQB_XnrVBTEmF8UzM-_2TDIJ7ZaB81XWKIQ7vk4bPpukAcqqxX14KMrQNc0vglhlP8UqKxj0Gjqf6Zgv2hX9prkmnHoxjimMH8L0UVhUvnHjGMynGfCCaV-neSKWU1VD-lZJkyA6uI7z9vNqFUDilkSaVJZKFkLkLWgq9CSukdWnkdXF5oGqAxpA_TueYjynAnhBCVakxlcvqZFCmlV2fH5xcekm8A4YBH_DLu90DjNWnuUKCc4wvNYyb4oA1ZJq0QzIrrVRn6RApF7kcZOhhWVzvh24fFcNw7g7Vy3PVLp_vrm8tziQJXSQwHr2dZtuazzNwN40Ds6JyoCJ4uIAgc93UcHsnWY-Dntnu-mE8YOsPHYU02Y8T6bD5Ts4N4C1npQsnvAt72jo8cyzZfIIkqZa1RwJEER9xNjpWVDrQetoICjMcc2d95E7EiElFUH7jwKW8b_rSMN5512v1Ol1KEjxJvYujxbrII-RsUDvi4-P2L4LVJiKvAx3EgwfZav9Neq7g60S7mafWh_QcZiMJj"
                }
                avaliacaoController = component "AvaliacaoController" "POST/PUT /notas e GET /boletim para lançamento de notas e consulta de boletim (RF08, RF10)." "Express / Driving Adapter" {
                    url "https://kroki.io/plantuml/svg/eNrNVs1uEzEQvucpRuWSCmiSIlC1igJp1UKrqq2aAoeC0GQ9CVa9nsX2tvw-DQ_BHV6M2e2mOMmSgrjgXLL-Ps988-PZfeIDulBkpuUpgKccHQZ2YNlSK3AOgWHMIXAGSjtKg2bb8hfalsQMxpheTB0XVu2wkWN39qoVMfxbVHyl7RQmaDxFiMo19La68Q5NsDBhj204woxgbYTWj8jpyVoza6Q_EvQ2IzAXQTilUfhgCCZsFLlldPtW1TMiOzFQkx5Ua5lUCan8jcVfhKcGvb_dV0V7Riie_pC8WhY6x1crwVJxTdisVkSwHBryMyx_i6xYxaNqtVp1TmBteIlGY4q8I84cG0NuDdBDfjF9gzPsTXoDwqcWyNI2kJtgSnCINkV3xAFP2IUaLtddoPeUFtK3bZFThCSi7pcb65DAieNMe-qXm8dFkN1BZeBLa8GNyPPSTei22VDQ2e-doSks76sEfHDSz7GX_UBZff7a2fnrOXdV1aAhJZGn-2BuwoBkIfyIlS4IFm5TDFEEOftQGmo7epfAKb0ryId74MiXTz6X0xRHc8laDeLzxT8dn1Kodf29hbn8LZR5rkq23FWPYVadWL7jCXnPblgEskGnMpD2VRMzFC7DZqgufiM0K2sTKJhcjwRskY1lFC3F9Ks_58LR_4u-pc6ek7lCUMpKT_msJDTBSvtU50bbRjSXmc-KD8XtZaPsstxegDJ90kFFxuevIzgjpfEmKvgsf4yJcK9DUWdkVP8dSltQJs0R56Dpxm5sDBZnk3Tu8egMOteqvn-Dk-ezp04ipWyf7nW31ldabBxDCTzdFUPj-qKLmV53_Q-FXV-RBDIhIEjfO1QI7YOXZxL_mNWH1YaivpT0SzmE9hHhYHR8BO3Nbq-z2b1FynLnNBkSI5LrFPPywwJe2b6XV3rSezjojwc7rAheaLoqq-TFHMq7H57K7PjxlWHXp2zQyURsUNDvjAf9Tmlr0HpCVpUfOD8BMWDeZA=="
                }

                # Faixas 2 e 3: Núcleo Hexagonal (Casos de Uso, Domínio e Portas)
                group "Núcleo Hexagonal (Casos de Uso, Domínio e Portas)" {
                    securityComponent = component "Security & Auth Core" "Portas AutenticarUsuarioPort e ValidarTokenPort; valida credenciais, token e perfil de acesso com a entidade Usuario." "Input Ports / Use Cases" "Core" {
                        url "https://kroki.io/plantuml/svg/eNq1Vl1v0zAUfc-vuBoSGkLdFwKhqKo2ysomwVq1lCek6Ta5ba0mdmQ7Gxvi1_DE79gf49pJt2RNWxjCfWl8j8899_g68bGxqG2eJoEhC4Yy1GiVBqkkBVZlYBVMlLUqhVhoiqxQMjALIR0whQlGi5lWuYy7KuFlz3p-VBBmjrG6FnIGU0wMVSJxJuDw7UF1hqaYJ7anpL3AlGBnhNKMSIvpTjNqJG4JDo8qwYwF4YxG9iYhmKokJr0afbdV9RKoNBOUoFd-rIK8EJ9vwvkq8ShBY7bn8rAzQs70h-DNslBrdb0x6BSXgCM_KgCpbIM_J-73GFVV8caPICg94a2jKNfC3sBzOMntHLpK0w6ggWwxuzRl8BI5dBlxCL4HwENIS3qKEblFJK2IUI9NjlqogdK2RLnxEugbs3D37rKo3IarK87d_AsIYaBVKgy1VxD93DKk40l_BI8UfMFExKg_qwXJ9cmtC4dgrOYed8kKPN4kCuMqsd-5VZFjQ100BCLNEko5ZraW3oK8mB9Spjjj-OHJISs4Zy-fnyvB5XiDlk813P-ysqi4amNDsRtcfoL-f90NX2dto0XsEFPGxNznS-oKwJCcYz2wOUfhVC2Jl91EXm50dZNNnpYUq7kaQI-KaUoiVUpN85SiSJoCKfJMlCfYFMz4-PhlA_9nVWR1S2rqTD75KxlbM5V21FqqyYLWGgta63K3NlnQKlriDM28KdikuqxHGZOLYnq3gC1RrpUnSiWEslomyTwtEZUiT95_Or-4fxoM-73T0ag_fIh_HF_0qzRrX0p7e511ZyQEvg3QhJ5AUDZmCJlWcX67nWF8fwqu_NsCIk18LCOBwgCVjnqappeNY6j1XMhXiEjF_lDz8pJzd9g7OHrhWWroVquztDiEiL-cd79Sj1qqqgGKPQzY2Agzd1mCr7Jt-JoSHr7utCedror5yyLoOoSRMJb7i8XABzL27qeCUxOpBDV3SdPns70_6bT3HVknOCYZu1vbb9LKIo4="
                    }
                    academicoCore = component "Gestão Acadêmica Core" "Portas CadastrarUsuarioPort, ListarUsuariosPort, CriarTurmaPort, ConsultarTurmasPort e MatricularAlunoPort; entidades Usuario, Aluno, Professor, Turma e Matricula (RN03)." "Input Ports / Domain" "Core" {
                        url "https://kroki.io/plantuml/svg/eNq1V9tu20YQfedXDJQXuYFiO0GbQhDUqILVBPANkp2XtjBG5EhemNwldpd2L-jX9C2_kR_rcEnKFLmU1CZdvZA7Z3bmzE3Ld8aitlkSB4YsGEpRo1UapJIUWJWCVbBU1qoEIqEptELJwDwImQMTWGL4sNYqk9FUxaz2YuZWDWHuMVJPQq5hhbGhmiRKBZx-f1LfoRVmsZ0paS8xIegtUJoFabHq-VEL8QfB6euaMGWHcE0L-3tMsFJxRLot_XGv1xVQaT6gBL1xqw1yjjh7S7ZXk4cxGrPfloO9J2RLB4J3u4Vaq6edwtzjEvDarRpAKuuJzyT_NVF1L75zKwjKmEDvJzL2898KJiFGnz8lIkSYKk09QAPpw_puzXJUd8hiyqV3IUvhzwB4CWlJrzAkmGKExmrUtyZDLdS10rYE5esl0G8UZlzCffYss8OWwod8-wiGcK1VIgyNyv2xO-OvoGHvXOT9UGJMt7WViK1W16wl4h_4cPfgMfPzrx2Gplqgvsl0gvspbaAtMm63y4KShtukVN3LZdhUmLntlrU5mSxRV5llVzrZXaDVIsxi1JM4k_uz1sC3eG7kW_ZcL7QyfmtoioZAJGlMCUlr9lXRALJif06pYqu3z285sobDzN7zPHoUzHEIk-e3LdxXqsqC3nZFesjtLNlDqX15aZfJ2NSqLw1dNT8AW5SW8_Gmem4E_18z-S_9U9LYbgUfl53ddRihpKrqEndRf29geeBWsMvycXcCv0I_F7Fo9KYnFru7_f9N7pdMjtLKlq8iYmVuVb6wbEU_Id8-JShin2CTWp_QkLzH92jufcLU9RtUjVejnipjMlFs9wtYvT2XSsWEsk3ThfwAkqGKxFr5JJEwoUhjIbHDY6EidU5WPHrVU61WZIzSHzx2Xz6Lz26EzTPZrylU-J0MN0k-gCW6MvGKXJ36RcjcsOFCWZA8fSe5tH_kl8uQNE9-J35UIqq73_Xf9erVeFOdQwh5gIErbzjOC7uIjTvA_-_QUC_nQGGxNaBzcFEipSWCRyFdNG2Rj0LRPxLr2m7wINeprqq4P5-dvAVN_EXBteNCb_j8fJiZI3dsx3TJj72o9dCab518u4BMilBEfGXkoy9P3hRnFPZ73_RgMBhD77RXI28pqWhA_3p-NTtbLK7mDdsdulUY-pPz28urXTpVBEqNgNMbYpp_K8EvcmT4K2V4-u14tBxPFbv-UdDTEBacOp4f_DkD1V35zIQqd3QAHbfn0fFyPDrOzxsH70hG-XfbPyz_dE0="
                    }
                    avaliacaoCore = component "Avaliação e Notas Core" "Portas LancarNotaPort e ConsultarBoletimPort; entidades Nota e Boletim e regras RN01, RN02, RN04 e RN05." "Input Ports / Domain" "Core" {
                        url "https://kroki.io/plantuml/svg/eNq1VlFP2zAQfu-vOLEX0FagbExTVHWUwrZKo6CW8cJQ5SZXZpH4ItuBDcSv2cO038Ef29lNNkPTwqTNlSLX993dd5_PcXaMFdoWWdowaMFgLrSwpEGRwoalHCzBhKylDBKpMbaSVMNcSOWAGUxEfHGuqVBJj1J2e_bOjwBhvoiErqQ6h6lIDQaWJJfQerMZruBUFKl9R8oORIawMhLKjFDL6Uo9aiSvEVpbgTFnQuIcR_ZbijClNEE9b919lHUFJM0BStBLP-ZBnojPN-F8gT1OhTGP5_KwDyg40xPBy2kJrelqqdExLgFbfgQARbZGn677PUSFLF770WiUmsBK91KkUtz9uPtOgDAgKwz0SOMK8CS_OB8LD4gFjZUzjmM2wk0DeEhlUU9FjPBRqFho531E2pZmN54DfsW44OZdZU6FjQJo3y2sQQRHmjJpsO0WDwvLqx0f4LbxIE2PlOGWEnqXUrQyW5xMpIWifhKBsZqbOszSt5iV_rNkp2f30vmtC2h-MtgTBkFmeYoZKmsWl9t0iosh5sQJB-XUYQKELXRWQY6r-QNMJph2XKQV7iD8fw_7LwSeVfxQ3Jq6H9H_b3g_TYfH1Pw_O-51u9dXjkc_eQtV9MCUa5qiMaS7hWWRZMzv0X5Sh_QF15tK8rWm6vzVGdnGpzoCVWQTfoPO1eSqubdBsiZHc3H65mLSzWXMmnXMynpswW7XQp84xKqiS_KzCuo27pJkErjc8OXHwt66oDKpPC-f6hWL1LVg1bQzRzSV6-mZcy6NQzRFRqGQyCgYSWbNlXZ5dzHjPQ5E3T8Ydwd73YP9wfHh78Xu0fDwpLv3Z2G4H66UsedfMuvrnblGjIAvdJzgEhe_z1GpD2yur7c2YXU42Gy9AH5u-eerNR9g0TEPwpSCQXb3M5GCrwXjyp_dES7q9iySRzebnRp1Inf7S_404UJjkbuvEfis2oa_A6LWdqc96fQoQTiReBWxu-EDKtgF3qOxLsu-iYl3jPto0f3U3ph02hsuYKexgypxn0a_AKgW9Ao="
                    }

                    authServicePort = component "AuthServicePort" "Contrato para hash de senha (bcrypt) e emissão/validação de token JWT." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqNVMFu00AQvfsrRuFSBGlJEQhZkdVQGooEiVUDJ6RobE-SVewda3fdqCC-hhPf0R9jd5OUjRtaxpLtnffezPOstWfaoDJtXUWaDGhqUKFhBZIlRYYbMAw5G8M1lEJRYQTLSK-EdMQacixWC8WtLM-5srInYx8BQy-x5LWQC5hjpSlAykbA4M2LMENzbCszZmkmWBP0MpQ6IyXmvcOsTHwnGJwGYGMN4YIyc1MRzLkqSd1H3z7qekdkZQtsSS993Cd5I75fbvsFeFGh1o_38rRLQtvpP8kP20KleP0g6BxvCac-AoJkc2A-I3d1WaGL1z6iaDsT6I1as7Rbdy0KSlmZHqCGZrWYoc3P9AaYNRaBHxHYENKQmmNB0FFucRfPYEEK1SVqS5BLPNLunrYKY9BG2Z_sKcSQKq6FpuEmkwTqgmtnX_1D_Bx8ypU_VC9nrghl0rXzmVckjxq8qRjLGPwy3aycfFMoEF27H1oUO6Fx97BfWMDLfkb-4bd-D90bjW7zQ92oRlEdAho7bo-k_iXsRLKtt-mgxejdpw-Tu1V6NR1fZNn06i_-8ctkGpbpbuTxcbJvP7buhCGgu5l43R6n3092VmK7gdLc_q4j26DAxp1F8E0OtT0F4sGrZJgn51wSfBW0jiET2tiPt8cFvCdtbn8xXOiCK1TQ71obnuTJ8MTVSaIzkqU7D_8ANeWxJQ=="
                    }
                    usuarioRepoPort = component "UsuarioRepoPort" "Contrato de busca e persistência de Usuario, Aluno e Professor." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqVVNtu00AQffdXjMJLEKIlRSBkRaFQtZQHoCKCF0DR2B4nq6x3rJ11I25fw6fwY4wdG61Sq4Xxg5M558zMWdtzKgF9aCqbCAUQqtFjYA-OHSWBawgMGYfAFRTGUx4Mu0S2xrXECjLMt2vPjSvO2Krs3kUXEUM2WPDOuDWUaIUipKgNzJ49ijNUYmPDBbvwFiuCyRKdLMmbcjLOWppvBLOTCKx1IFzTMny1BCXbgvxN9OWdUw9E9lqgJz3u4iapG6Trl2m_CM8titzdq6NdEmqnfyTfPhZ6z7tbwXbinnDSRURwHEbO50V7HbLiKZ52kST9mcDkgzToDb-nmq_YhwmgQL1dr5p9fuUVWNWKwPcENIwL5EvMCQ6UPd7GAxC01-infZF04N6HFK48V0Zofs2mWESSrJEcvVZ6XUxNkYIEr29jrOiLwA9wjbWj2vMKjX3XvEEV541FrUQumNLk-nb7_ytqTfvNTWu1a-xzVXQ_RrSfvuxlP5Pu1j36wXF0Kg_BFDCMEGUd6yc0kqfWyxhQDe7GQCG3wUuUzRi49wKDl8hszSKN2ad7y7HjjNkSutjm4eM_Olr8NZ22nUTPj4BAt1GjfzFRYY51u5ngs5uL7oR09mQxzxZnXBB8NLRLYdmKKtTlAa9Iwu9fDOeSs0Wv4x-0nB9ni_lxW2eRnJIr2u34B2Cut_0="
                    }
                    turmaRepoPort = component "TurmaRepoPort" "Contrato de busca e persistência de Turma e Matricula." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqVVdtu00AQffdXjMKLEaWlRSBkRVFLRaESoIpUvACqxt5JWHW9Y-2uW5XL1_Ap_BizjpPYjduUyUOsOefMnJ3dtQ99QBfq0iSeAniq0GFgB5YtJYErCAw5h8AlKO2oCJpt4i-1jcQSciwu545rq47ZiOzRSRMdhv-Oiq-1ncMMjacOoioN-6-edTM0w9qEE7bhI5YEoylaPyWnZ6Nh1lT_INg_6ICVGMI5TcONIZixUeQ20ddbXS-J7KRAS3rexCapMdL0y6VfBy8Mer-9V0N7RyidHki-3xY6x9f3gtFxSzhookOwHAbmcxR_t1ldFy-bSJJ2JjA6r12Jn6jiM3ZhBOihupxfhJi9cJK-qCQPPxOQ0DaQm2FB0FO1aIwn4NFcoUubAtmC9xgyOHNcak_jK9Zq0qHntS_QSZVTlWqVgQ9OzmBX0ZSAX2BrYwaVx6z0nNOi-VtW2IFKziMrfk9BX_H_FDY63rVzVujTDf6Xb5tU8SCcGXnPLq2WT6d3r-aOIkemtvwBRVPURm5jijHx4DqLya_0abl8ymCV3L4VK-qRzA1vW9iBZmOHPa2kvaH-Tpq_5kIszkPnvDwFrWBZq5NdbOYQorQvdGW0xSG0t-mDhPX29OGezfVKtlttJzQEtbMaVMXpCpAzG0LbtdC_W7u7k3ZqWVydl8NCQDIg6-Xlinco1gsYVkmrAqv4kYCvduzl9Zztv5iM84lcJoLPmq4zmEaR9JXEW_Lh7x-GN75gg07891qO9_LJeC9WmSSHZFX8TP0DNTs0KQ=="
                    }
                    notaRepoPort = component "NotaRepoPort" "Contrato de busca e persistência de Nota." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqNVM1u1DAQvucpRstlEdCyRSAUraKWqoVeqopFvQBaTZLZxVrHE9nOrujP0_AovBhjN4sMTdudHGLNfN8347E9h86j9V2jM0ceHLVo0bMFw4Yyzy14hpK95wZqZanyik3mVsoEYAMlVqul5c7Ux6yF9uw0WoJwP7DmjTJLWKB2lETqVsHk_evUQwvstD9l48-xIRjN0LgZWbUYDaNm6opgcpAEWykIlzTzPzXBgnVN9n70w5NVb4FsRaAHvYl2HxQLiflKyZfEK43OPZ0rwj4RSqYdwY-Xhdby5tFgqLgHHERLAIb9QH-Owvc_Kq3iXbQs63sCo3P2-JlavmDrR4AO2tVyLjScW_HOW3HDdQZiyniyC6wIUk4fDPYCHOo12nGg5xH1HHK4sNwoR9M1q7pIwOg71OpqZ3zZuQqt5Dyrx6rOwXkr1zVlBAW4AdNpnRK1Co9HiEe6M3zypbMNjjGsz_7KvAQf3GcP6n79Pih5J7Yj9zaLv3g34naT5r0CVcNWIPH2dQ6F-qyDrLW0FivkoaDE5Crk0qemlGc3cCKXASHHsua42kLDvsKpJJRr6YNX1W0QVfWWuX6Q1bfgnxu0t1fcdSOHlqyT1hIQVGycjA_MhFJhGwYafDNTJ6Mkn7wtpmVxzDXBpaJNDrNAalBmDnwk53__YjhxFWu0st802XS_LKb7QaTIDsnUYaL-AWxaxfs="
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
                    url "https://kroki.io/plantuml/svg/eNrtVs1u00AQvvspRuESRH9IEQhZkWkoFCoVVEjFpVTR2DsJq6x33N11Q_l7Gc48RV-MtZO4TuI07b2bg62db2Y-z3w72X3r0Lg8VYElB5YyNOjYgGZNgeMMHEPMznEKQhpKnGQd2LHUBTCFGJPxyHCuxQEr7_bosFw1hP2GgidSj2CIylLNIjIJnZdP6zs0xFy5Q9buI6YErT5q2ycjh61mVF_-IOjs1YyZJ4Qj6rsrRTBkJcisWl9vZD0HsvEBZqBn5VoFlUTKfLHPV7MnCq3dnKuEvSf0me4Ivp0WGsOTW40F4xlgr1w1gGbXUJ9e8VtG1Vm8KFcQzGoCrdPcpPiZMrbS6-mqJzBzZFqAFrLxaOAK88BU9gFOAfAzAL-k9u9DTAiqOCds3MxarCdgUV2iaZeRwinuMYRwYjiVlrqXLEVUg8e5TdD4KEeiLUUI1hmvyrpHGQJ-gc6VavQ8YCFH3E7KxzzCFmReoSz4mJy85PsEVrI4facs0LZX8Gfnq1DPwWOGZC2bdjZ_O1r_NWuC9FSu-QN6nyRX_ny2sdi4c5xp5Sv_djp_C6Ha3NyKCtrzdcNlCltQNraZU-W6UNTfQfkojwg06w9kmilKSTu7VlnbIGKf6w06jNHSgZIe_qC7B91t0N3NzFqUzsLQusjJXHVPo7a9ULVOFkPVvgoh12PNE312vlCJxSrQd0pyR_eJcFOIhjPCkxrDPyAFzMPWdqfaa7IIaROZKamxyTrT6ECVIm1EzOU0WM68wLUq_d34ll0dNNum_z1r_ApNeIPO09hfHWo01gyU7e0IWp3Wcs_DWZsQ-p-Ob_Pf2Ylu-hBCihlJnFLc5LZQksq1OBTX_4rtwDNPPNxf2eCr7lp_WQo7z6NuHPmBQvBF0iSEvj-b5KeE33hH1l3_ZXhrE1boP21N8u5uHHV3i3BRsE9aFLfH_xpIZtM="
                }
                notaRepository = component "NotaRepositoryAdapter" "Implementa NotaRepoPort com persistência relacional SQL." "Driven Adapter / SQL" {
                    url "https://kroki.io/plantuml/svg/eNrtVc1u00AQvvspRuGQIEhLikDIikJLaWklVJWm4gIoGtuTsOp6x-yuE1p-XoZH4cWYddOybZ223BkfvNrvm29mZ8beTefR-rrUiSMPjiq06NmCYUOJ5wo8Q8becwmFspR7xSZxJ8oEYgkZ5iczy7UptlmL24PdxiKG-4wFL5SZwRS1owgpKgWDF0_iHZpirf0uG3-AJUFnjMaNyappp501VmcEg40IrCQhnNHYn2qCKeuC7E301Z1ZXxDZisCS9LSxm6QmkSZeJvEiPNfo3N2xGtoeoUS6J_n2tNBaXtwKhoyXhI3GIoJh31KfrfBcZ8VZPG8sSZY1gc4Bezyiip2ScTrdKrDyZDuADqqT2UT8cWIv4Qme4_AtATFlZD3FnOBC5ZCtX4LBHoFDPUfbCzppw3oIKRxaLpWj4ZxVMYrI6GvU6uze_Kx2OVqJuV_0VJGC81YGOPYICvAdTK117KhV-JzEcUvXhneOa1tiD8N6_1LmMfiwvb9S98OnVslzsXv6_kiaVzMt0NoKUGWlqSTj3aoq96HIRP81eszQ0bZWwv7fg94_-PahxOqIF8e8Y7zypz35-s7PLpvBMSzjjv0d_atlvzL8hVVz6WAKXfdFK09dKUNX-utnllw37lADv4yaGIHV7JBZBzC8V4wNL6LIP0EVcHHsaLep7qQda4q1AsO5jATmyG2gYBzOaOoyk594lF77PPf7I-gMOtfrlgJ9pbyWURm_e3uL-9ra6PLEaegaKQRLM2m95UQi58KTyw8-mqGTaycdPBsNs9E2FwTvFUlXx0KlEuV-gjfk_O9fDDsuZ42SW3vQ4Xo2Gq4HtVGySaYI1_AfE_N5KA=="
                }
            }

            database = container "Banco de Dados" "Armazena dados cadastrais de usuários, turmas, matrículas e notas." "PostgreSQL / SQLite" "Database"
        }

        # Relacionamentos Nível 1 e 2
        aluno -> webApp "Acessa para consultar notas e turmas" "HTTPS"
        professor -> webApp "Acessa para lançar notas e gerenciar turmas" "HTTPS"
        admin -> webApp "Acessa para administrar cadastros, turmas e matrículas" "HTTPS"
        webApp -> apiBackend "Realiza requisições de casos de uso (Portas de Entrada)" "JSON / HTTPS (REST)"
        apiBackend -> database "Lê e persiste dados acadêmicos (Adaptador de Saída)" "SQL / TCP"

        # Relacionamentos Nível 3: Frontend -> Driving Adapters
        webApp -> authController "POST /auth/login" "JSON / HTTPS"
        webApp -> academicoController "/usuarios, /turmas, /matriculas" "JSON / HTTPS"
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
        academicoCore -> turmaRepoPort "Turmas e matrículas"
        avaliacaoCore -> turmaRepoPort "Titular e matrícula"
        avaliacaoCore -> notaRepoPort "Notas e boletim"

        # Output Ports -> Driven Adapters (em runtime, via Inversão de Dependência)
        authServicePort -> authAdapter "Implementado por (DIP)"
        usuarioRepoPort -> usuarioRepository "Implementado por (DIP)"
        turmaRepoPort -> turmaRepository "Implementado por (DIP)"
        notaRepoPort -> notaRepository "Implementado por (DIP)"

        # Driven Adapters -> Banco de Dados
        usuarioRepository -> database "Lê e grava usuários" "SQL / TCP"
        turmaRepository -> database "Lê e grava turmas e matrículas" "SQL / TCP"
        notaRepository -> database "Lê e grava notas" "SQL / TCP"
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
            autoLayout lr 300 180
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
