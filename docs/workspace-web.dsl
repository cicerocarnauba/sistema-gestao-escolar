workspace "Sistema de Gestão Escolar" "Arquitetura Hexagonal - Modelo C4 (Equipe 5)" {

    model {
        aluno = person "Aluno" "Consulta turmas matriculadas e visualiza o boletim acadêmico."
        professor = person "Professor" "Consulta suas turmas vinculadas e lança ou edita notas dos alunos."
        admin = person "Administrador" "Gerencia cadastros de alunos, professores, turmas e matrículas."

        sistemaEscolar = softwareSystem "Sistema de Gestão Escolar" "Aplicação web para gerenciamento acadêmico de alunos, turmas e notas." {

            webApp = container "Aplicação Web (Frontend)" "Interface web responsiva para acesso diferenciado de alunos, professores e administradores." "React / TypeScript (SPA)" "Web Browser"

            apiBackend = container "API de Gestão Escolar (Backend)" "Implementa os casos de uso e regras de negócio acadêmicas seguindo a Arquitetura Hexagonal (Ports and Adapters)." "Node.js / TypeScript (REST API)" {

                # Faixa 1: Driving Side (Adaptadores de Entrada REST)
                authController = component "Autenticação HTTP" "AuthController atende o login. Nas rotas protegidas, AuthMiddleware valida o JWT e verifica o perfil antes dos controllers acadêmico e de avaliação." "Express / Driving Adapter" {
                    url "https://kroki.io/plantuml/svg/eNqdVd1u01AMvs9TWOWmE2Nbh0Aoqqr9sDIm2Kq1jAtAk5u47VHT43DOyboN8TRcIPEaezF80qxL03ZDuFKrxp_t73y2T_asQ-OySRJYcmApRYOODWjWFDhOwTH02TmeQKwMRU6xDuxYaQ-cQB-j8dBwpuNDTiTsWTu3EsKOMOap0kMYYGKp5IlTBY03O-UnNMAscW3W7hQnBLUuatslowa11aiuuiVo7JacqRDCIXXdTUIw4CQms-w9eJL1PZCNJChAL3NbBuVE8np9qVfyRwla-3StHHZMKJX-Efw4LTSGp486PeMCsJtbCaDZrdBn33-qqDKL17kFQaEJ1PYzR9qpCO9-3_1iOO71OjVAC-l4eImZG11GQsJwkpCBHwGIKe3IDDAimMeaTzZDo7jDxhUob8-BrinKZHLrQihz4XLEe_98A0LoGJ4oS80lxFnmBNLKk_4MKgwuMFExmh6PSa8v7rw7BOuMzLcvNsPjTcIYlxPnXfMkR4fVU3t7AVhlB-FqFUo0Eh4qXTf0PYRz-p6RdZtgyPp_NmVtaRM0XYs4p_LdznS-u2VJrljFrdU0P6o4TmiKhhZoXpVkkURVlUrkHg70Pww9swXB1VCZjvRG2Xqa_4SSSC4WndxA_jz58s0HFmWOUQt9s7q3H7xuBfBt72yhtSr2rAfCO5apvm9tCWBJj3DRsa7A7IjVCq7QbilzNm980W7JkE1Y4stV_OKBUcORAx5UWjVPdjQb0JhBy8YZdn7v5IeG0i4LKEztHByzhYddFK-c_e7PREUMJHctoG_6bIu38iDScU5jRqgy1FtbrTXrG0pmaS9C_by909hYF1ztTlgMnXA0KT8R9SC5CCzvDYm8RTjpnp3OA0uT7QOXFn1e74AEY-Dkcy9nvLsRSAsiTP2MwlfdtPLuCRuvWs1-65BFpwtF0xC6yjqaoBfunZzAX31HNuIEjazPijuxud1vNbd9rlawJ8r6N_Ff0qqKRA=="
                }
                academicoController = component "AcademicoController" "Gerencia usuários, turmas e matrículas. Para o aluno, GET /turmas lista as turmas em que ele tem matrícula ativa." "Express / Driving Adapter" {
                    url "https://kroki.io/plantuml/svg/eNrVWG1v2zYQ_u5fcfC-pGtSN-2abYLhNfPqrkXnBHG3L9tQ0NLZIyLxVJJq-vpr9lP2x3ZUJIWWGMsIvA-jARvmPbx7eG86-6mxQtsiSwcGLRjMhRaWNChSOLCUgyVYkrWUQSI1xlaSGphLqRwwg6WIL9eaCpVMKeVjX83K5SHMXyKhK6nWsBKpQU-S5BKOv3vo7-BKFKmdkbJzkSEMF0KZBWq5GoZRC_kR4fiRJ8yZkFjjwn5IEVaUJqi70h97WddA0qygAj0uVxdUEintLdmeJ49TYUy_rRL2Mwq2tCN4Oy2hNV1tFTrGFeBRuTyAIhvwz6l7tVE-i5NyDQaVT2B4GvOFMhnTlI1pSlPUQxAG8sv1G1HL3sSNED4NgJdUFvVKxAhTkQhjtdC_mkJoSeekbQVy6z7ge4wLzt4DJlXYqHPghds-BEOpjKUVrDiCxc2X08KispKp0D2I4FxTJg2Oq8MXaIqMzgrLOial0S-DFsFX0tVOhTe301vJlO94zqdkynbKT_gM7F1cSYXJPij-_uctJKdaCv260Jno918DvZvnyqM7-I0TwnD9VrZ6HRe1D8zK7a2Wb3XHL8JqGRep0KdpofpzqoW_m2MaJTukU4Pd4pe7mv8JrUi5HYseJ10zqaKjaYXGkL6dTl5DXiQRcAFyr79b7jS2gvzKzgeBtuKxOoK41QQgCjYS70S6UcaM79a1r78pEohaxeWjNjMWolDSdzi0PN5QCUTCO5ttpihEoSTv2LrJs8bMZup5kc7J2ModBxrfRnCBbws0XAgajftmcr4dHoLC91wzc36fFaocFfwYvyOZTDy1a6y1mn2qdWxLj-2Z63UU_hOlTWj37YcmpHumfZMq-1HcaUGdjr7RemQCdafxdmNK5JpCkkSaWOapVCIkzXnApIReoZXvgse9BrdVPKcMf9hEhC_WanT_07tdI4RrMa6JlL2mvF7dvj0Uz4tlp5nz54a446C2mh2co5hbaB8zwZNWQNC0zGCwQo-YBw8m4YGUs_ls8RpGRf38OLiYPXx8b6uiwOAYwfNnbS0n27W0JruaiL1-4jgF3_QoCMxhFQ9Pyckh8Pv3gK62uRz555fb-HaXK4ZGiMpCk1hoRhn6Bns0hya4-u7ZzUPNaXqyC8fWwFXRa2sa9cej27I4ubj8RCo_Cni5OJv3H283hrYG30HBA0dHExh-PexWUVQXanOzhMyAMz4WuevL8IcaG_41HR0_mYyXkylxmH-TeMXDG7uJK8nF_Tn3-H_-JnhmYuIA8DARuM14tJyMR07XZPAUVeL-W_gX2Bd0FQ=="
                }
                avaliacaoController = component "AvaliacaoController" "POST /notas e PUT /notas/:id lançam e editam notas. GET /boletim retorna o boletim do aluno." "Express / Driving Adapter" {
                    url "https://kroki.io/plantuml/svg/eNrNVttO20AQfc9XjOhLUFuSULWqrCgtIKAgBKih7QNF1cQ7SVesd8zuGnr9mn5E39sf69g4sCRuoBIP3UhR7HM8c2b27MQvfUAXisy0PAXwlKPDwA4sW2oFziEwjDgEzkBpR2nQbFv-VNuSmMEI09OJ48KqDTby2IOtakUM_xEVX2g7gTEaTxGicg295934Do2xMGGLbdjHjGBpiNYPyenxUjNrqL8Q9FYjMBdBOKFh-GwIxmwUuXl0_VbVUyI7CVCTnlRrnlQJqfKNJF-Epwa9vz1XRXtFKJnuSF4sC53ji4VgqbgmrFYrIlgODf1ZKz-zrFjFs2q1WnVPYGntHI3GFHlDkjk2htwSoIf8dPIBp9iH9AqEry2QpW0gN8aUYA9tim6fAx6yCzVcrodAnygtxLdtkVOEJKLulDcegWejUx1QgiUwvL5YKwLZoFOx5DIkcOg405765ZMHRZBHB1WW760ZLVKDF8uhW2dDQWd_V4SmsLyjEvDBien_WcpOoKxOcqno-OSGpmr_oaG5kZzHYK4aAslMIyNWOlOVcJsKjcrM2YcyUNvRWQKv6awgL-125Msrn8vT9AgsfZJN2ZfvrcJWEyOu8Jy1GsQxi3sPOaFQ67-fqHN-mDHcDSvY8q56AVMLxKU6HpP37KLN31FNzFC4DJuh2mGN0NQWTaBgclATsEU2kqHYWNf1QbhRkv6fNM6dkBtSF4hKWekJH5WEJlhpn-rcaNuI5vIvxIr3JO15o_Ry270AZQvFYUXGxycRnJHSeFUZfJMfxkS416GouzKsf66JPSgTk8R9aDr5KyuD2WkpLj4YHkHnUtWvn3D4ZnrVSWQ726-3us-XF0ZsnHkJbG9KoFE9MCRMr7t8R2GXRyWBTAgI4n-HCqG9--5I6h-x-rw4UORNab9sh9C-IOwOD_ahvdrtdVa7t0iZd05TIAkivU4xL-cBvLd9Ly8ZSe_poD8abLAieKvpotwlL-FQ3kZgW2bL7x8Mmz5lg04ma4OCfmc06HfKWIPWS7KqfOX6A1eVFYw="
                }

                # Faixas 2 e 3: Núcleo Hexagonal (Casos de Uso, Domínio e Portas)
                group "Núcleo Hexagonal (Casos de Uso, Domínio e Portas)" {
                    securityComponent = component "Security & Auth Core" "Portas AutenticarUsuarioPort e ValidarTokenPort; valida credenciais, token e perfil de acesso com a entidade Usuario." "Input Ports / Use Cases" "Core" {
                        url "https://kroki.io/plantuml/svg/eNq1Vm1v0zAQ_p5fcSoS2oS6NwRCURVtlJVNgrVqKZ-QJje5tlYTO7KdjQ7xa_jE79gf4-KkzFnddkzC_dLcPb577rlz4lNtmDJFlgYaDWjMmWJGKhBSYGBkDkbCRBojM0i4wthwKQK94KIEZjBh8WKmZCGSrkxp24ueXQ5Cz1kib7mYwZSlGh1PknM4fnfkWnDKitT0pDBXLENojZjQI1R82vKjRvwO4fjEceZEiM1wZJYpwlSmCap17_udrFdAqShADXpt1zrIErH5JpTP8ccp03p3Lgu7QEaZngjeTospJW-3OkvGNeDELgcgpPHoc1b-HqNcFm_tCoJaE2odxoXiZgkv4awwc-hKhS1gGvLF7FrXzmtGruuYXPAjAFpcGFRTFmO5CYXhMVNjXTDF5UAqU6PK9QrwO0Wh6d0jUoUJ13dclvZ9CGGgZMY1dtYQ_cIQJLJBfwaPGHxlKU-Y-iIXKDYnN6U7BG0UzXiZrMKzZSpZ4ga2nVsnOdbYZRqBZ3mKGfn0ztLbUFT2IeaSMo4fnkqkgyvlpfNzw6kcK9DqqYH7X1JWFbsyeordovIz-D-5G1sGzdbaaDZPSsSUMAnN-iq8A9Ao5qzp2J2nUqyRyNL3Jagb7jZbF1kdwp_PA3xUlC-RkBn67JgxnvocGSNLXKTM58yJi902sH_8RN0WNRjqYvJPVLZkq0axlqQxYj4Z2htkaG_K3d4mQ7sajwum5z6nj3Vdj9S64JV5r4KtUOVoT6RMkYn1MisIdDpmmWMUOeW2zj58vrxqPTwPhv3e-WjUHzq2s0_jq37LDbvxpXVwEG06PyHQbQEn-IwA9bCGkCuZFHe7I4z_no4b-zaBWCEd2ZgzrgFrhW0Y38uojNCYwZCuGLFM7IGn7XXMvWHv6GTfRmmg2-1opXgIMX1Z739nFrVi1QBUPQ1I2Jjl5WUKvomOpmtMePwm6kyirkzoy8PxNoQR14bmjcjAR9Tm_peEcx3LlCmaGt_ntXM4iTqHZbAoOEWRlLe6P26MLP0="
                    }
                    academicoCore = component "Gestão Acadêmica Core" "Portas CadastrarUsuarioPort, ListarUsuariosPort, CriarTurmaPort, ConsultarTurmasPort, ListarTurmasProfessorPort, MatricularAlunoPort e ListarMatriculasPort. Valida permissões e a unicidade da matrícula. Entidades Usuario, Turma e Matricula." "Input Ports / Domain" "Core" {
                        url "https://kroki.io/plantuml/svg/eNrFWF9v2zYQf_enILwXZ42bpMW6zTCMem7cFsg_xMletiE4S2eHiEQKJOVsXfdp9jagnyJfbEdKsmlZsl0jaRQgtnh3vLvfHX9H-K02oEwaRw2NhmlMQIGRigkpsGFkwoxkY2mMjFnIFQaGS9HQd1xYxZiNIbibKpmKcCAjMvtu6B5PQ99CKO-5mLIJRBo9SZhwdvTTob-CE0gjM5TCnEGMrDkCoUeo-KRZrTXin5AdvfKECQUEUxyZvyJkExmFqFalv2yMulCUijbIlV67Z1XJBeL8jcmfJw8i0HqzL6f2AYE8bam8PixQSt6vFdqIc4VX7vEUhDQV-PTtX1nLj-KNexqNHBPWfI_aPPwrWT-A8OG_mAfABlJhk4Fmyd30ZkpykDdAYrTSm4Ck7O8Go4cLg2oCAbIBhKCNAnWtU1BcXkhlciX7vGD4JwYptXCLIktNZ8Xgo13eZ1pGPOAGaOMOGy1e-qlBYch9KPdYh10oGXON3dz4EnUay_PU0B495_SfRinAE24PUK6v68Ob8MgoeUFWPCI_7pN9ZgQxTrjA8DFC_O2PmiAHioO6SlUMm_Gbq-6GnDPdAreBFJoOce5rI3CdssHQLa_1XAvHKRjFgzQC1Y9SsbmnSvq7ATPfZIt2yjFRcoJaS1UfYFKofAw7jNqeaHa3is19bYAui2-ey5q67QrPOzQQ0cyAykgc_a0c8muNA9DIeJxEGNP2ehNxtFlanJ9EUhjXizer6elBam5pBM04Zd9h_cXbkt5zEVGGxzIJVaCxlqW2xeJ52Syv_JyeqmpeR3NtZjJycPldFd9Llf5qFL4JZeZ5L7NfVfJrCfWJEHg0cvb7uMR-te28niW3yzguaCfXO_Xfd0Knbe9GxXZn-dc6_L4Rf_voLri7Fthaev86vJ6k455yrJTmfAU-628O27fI47bmM9xYMsDyBJcg4CErWnnpTMRYtY4x0OSoEMyzrxJqFLfwAfRtlTDJplExljyUEql1yrPlVrI0vGzeYykjBLGapsPQe58fNl_JlXELJAIZ8qmskoRcBzyJuICatLgM5QkaPqs097hkVfxiIT6-4sZ2RhX5rIVh3g9bZAmu7SpFrverRUC5QSmELPqAZmwIxzEJ34FBv_WJsfrWrrVXaYkiQEXXMCeeSR76ibnKsnb7c6_oZbc8L_CqqO7q-fLlXI_82HDzzQ-8drEbVN_VSub5OM08rlx5rHLWbrknZDMuXGVMVtvMsPrO4Fu7-Q10MFRxbFqXw8M3-4z-_7znxVszk5ciyd0VMexnTaBdVekD3WDUzsOP_t6rE8lue-oRQGT1HCU8fHGKtJnGVLPZwxebt9Ruuxr-Lu82BWVZj26rRIAhhEghnR2-zkLKsml-36TS91jzqOmVxWBcJMdaF5fnw-PR6Pxyb9l3jW1RoFb_5PrsfJ1NgWdu0aBWDSCxv7ux30VX80_YOfqh1x33BpJC_5XjPZE5AURUymih-N3lWAfSBtpmNb_EdA_Gve6B3a_XeIsitL8B_g-y8qiq"
                    }
                    avaliacaoCore = component "Avaliação e Notas Core" "Portas LancarNotaPort e ConsultarBoletimPort. Valida a nota, a titularidade do professor e a matrícula ativa. Calcula a média e a situação no boletim, acessível ao próprio aluno. Entidade Nota e objeto de valor Boletim." "Input Ports / Domain" "Core" {
                        url "https://kroki.io/plantuml/svg/eNq9VsFuGzcQvesrBspFQaMkdpuiWAjbKIrTCqhlQ0p8SQKD2h25rLmcBcmV66T5mh6CHvoV-rEMqd2YslaycwkNGBTnzczjmyGXz60TxlWF6lh0YLEURjgyoEljx1EJjmBOzlEBuTSYOUm6Yy-l9sAC5iK7vDBU6XxEit0evAojQtg_RU5XUl_AQiiLkSUvJRz88jRewYWolHtF2k1EgdCdCW1naOSi246ayQ8IB4eRsWRC4gJn7lohLEjlaLatL-5k3QDJcIAa9GMY26BAJOSbc77Inilh7d25Aux3FJzpnuD9tIQxdLXX6BnXgMMwIoAm16LP0P_dRsUsfg6j06k1ge5wKZQUq8-rfwkQJuSEhREZ7AJPysuLcxEAmaBz7Y3nGRvhYwd4SO3QLESG8IfQmTDe-5SMq81-_AD4N2YVN2-POVUuiaBjv_AILCmZSSc4WAKzmx_DyqF2MuO-fAgJnBoqpMWB9zypHLumIcunzi0uI9KW-06YF6TQyWI3I6EqTeM8AesMd_43Uxk7LOoka0Zv329wCk0QbfiNxZGwCLIoFRYc0e4Wru9rJ6ZYEiec1FOPiRCuMkUDed3Mb2EKwXvLKtXgjuPfG9jvVqq1LLfL1CLOHZX8ls3dT6y7JP-OvdN2tkIVNlrZEx7nv0JDIzKVhhZoLZmIwDhvQwZl2k31LltNzb3QZmQb3zYJ6KqY882-VXy_m41KypYc_d3p-7tJ9_cx67cxq_fjKnb7IMyZR_Q0LSnMGqgv3pJk3ubS-5ryph_uE-Ajf9W5Mp88K5k3qZf39cqE8s3eHI-1I9oEDH-lSKvrOsbb9z5KjZqirQraLklthsGAw1QINP-LnxFputFve1olfB2gJXeEKTCX4qv48A9PlIrsVrKi68LN6umQ-xYL7t59AvRqXrH6zCZp2__2zrdSsQbuusSNvXePjs-Hk5fD46PJ65PuzfLwdHpyNnwZL02PNtbqXNufgceP063D7fXLcI57XMLZSUAJvfosgCpgUXmlN508PXgE_P8w_P_pYYix65r1kZqSJ42QUPLZCFpCxi9Jf72u_g8G1nu5zvFsHbfxjRg1QYrVf77MuC5neFpsuPT7aYvmiX8wSn7Nsl6ZKP0DFt7pgeWnY3LwLB3M0xHlCGcSr3x3WL4_BbvAb2idf7wc2Yy4FfiI73rSDJ7M08ETHzDtPEed-9f0FzxhsMs="
                    }

                    authServicePort = component "AuthServicePort" "Contrato para hash de senha (bcrypt) e emissão/validação de token JWT." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqNVFFv0zAQfs-vOIWXIehGh0AoiqKVsTGk0UYL8IRUXZJrazXxRba7qiB-DU_8jv0xbLcFtysbFymK7_vuvi9ny2faoDKLtok0GdDUoULDCiRLigx3YBhKNoZbqIWiygiWkZ4L6YgtlFjNp4oXsj7nxpY9ufQRMPQMa14KOYUJNpoCpO4E9N-8CDM0wUVjLlmaIbYEcYFSF6TEJD7MKsQ3gv5pAHbWEE6pMKuGYMJNTeo--vZR11siK9tgQ3rp4z7JG_F6pdUL8KpBrR_X8rQrQqv0n-SHbaFSvHwQdI43hFMfAUGyOTCfgXv2WaGL1z6iaDMTiAcLM7NbdysqylmZGFBDN5-O0ebHeg2MO4vA9whsCGlITbAi2Kvc4C6ewZQUqivUliBneKTdO18oTEAbZQ_ZU0ggV9wKTek6kwXVFbfOvvpH8XPwKdf-UL-SuSGU2b6dTzwnedThqmGsE_DLfL1y5etGQdGtO9Ci2hYa9w71wga-7Ee0N6GQsTMevSgPKVKLojkEdLahR3L_Ear5g7bJQ5qaVUdZFojFg3cfPwzjv-v8ZnR5URSjmyA3uP48HMVh2_3NPT7Odn8nsW6FIaA_c_J1O5xeL9s6S-ymSnP3q42sQIWdu5_gq0y1vRmS_qssLbNzrgm-CFomUAht7DDsFQLvSZu7nwwXuuIGFfT2raUnZZaeuD5ZdEaydnfkbxxRtsM="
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
                    url "https://kroki.io/plantuml/svg/eNrtVdtuEzEQfd-vGIWXIqClRSAURate1FJ4QBFBPCFFs7uT1MTrWdmzDS3ia_gUfoyxk0puu7R8ABNpLz7nzJm1x85hEPTSt7YIJBCoQ4_CHhw7KoQ7EIaKRbiFxniqxbArwsq4SGyhwnq19Ny75oStyp6cpcgY4QIbXhu3hAXaQBnSdAb2377MR2iBvZUzdvIRW4LRDF2YkTeL0TBrZq4J9g8ysNOCcEkzubIEC7YN-fvo8aNV3xDZa4It6VWK-6RUSPKr1C_Da4shPO6VaOeE6vSP5IfLQu95_SAYK94SDlJkBMcyMD9H8XeXlVfxJkVRbOcERh_Wclz7q06Oerk4arAT8iPAAN1qOf-2lnmV0DkqPMcNDj8K0DBOnxdYE0Strv-lqWnKXrZ4jGewJI_-HIMS3AXuhHid9h7HEMRrvz2FMUw9tybQZDNSZuqa2_gl_i_i55CGYvqhfBWzJXTl3XI-84rcTodXlrEZQ3qdbt6ifJMoE13G3jb1jVDiNffLEyTZzyLdUhfA0BSDaTtLLTkJD8zeC9AVmFHtdc_fKyuBp9873e7hvRvCA1r5FNsjKOr6ttJN9n9hbrduzrjVt6GvhhypRWOHgE4TJmSaHnK3wQbY3S1vm4911wXjEEiPzpqb9GGFpqhVoMc5fHWToAfpeP91OanKE24Ivhhaj2FmgmhdKoN3FOT3L4bTULNFr00wZD7Zq8rJXkxWFofkmvi_8geXjSMf"
                }
                usuarioRepository = component "UsuarioRepositoryAdapter" "Implementa UsuarioRepoPort com persistência relacional SQL." "Driven Adapter / SQL" {
                    url "https://kroki.io/plantuml/svg/eNrlVdtu00AQffdXjMJDglBbUgRCVpQWSgtIXEoDvACKxvbEWXW9Y3bXDeX2M3wKP8bYcapt46bwzPjB9p4zM8czs95959H6qtCRIw-OSrTo2YJhQ5HnEjxDwt5zAZmylHrFJnKnytTEAhJMT3PLlckOWIvbraPGAoabY8YLZXKYoXYUIFmpYPjwbrhCM6y0P2LjX2FB0JugcROyatbrZk3UV4LhbgCWIghzmvhzTTBjnZFdRx_fqHpFZCsBWtK9xtZJjZAmXyL5AjzV6NzNuRraM0LJ9JfkzbLQWl5sBGvFLWG3sYBg2HfU51F9XWWFKh40FkVtTaD3zlVoFZ9QyU7JRJ0_yrD0ZHuADsrTfFotCVN7wZjikgLfIhBTRp5nmBIEsY7Z-hav7Q441GdoB220eMW9DTEcWy6Uo9EZq2wcuCSVS9FKpOfZQGUxOG9lPkOPNgh8B1Np3el7WKDSr6uXKM5ppVEikfFqplKZd_tvQbWqd-GglM9Vek88mocO3w-flm4_oubWDANcV2lQRampEFVuQwW3IEsk0RP0mKCjA63E4X-v77IwBZYnvHjLh5LXnw9k41x8vqzX7u3bek8ul_PSwGZWnUlzYui7z1p56ovgvrTO55ZcP6x8A-8FzQnAMj9m1jVY3wNAGeUn6ZwKHHT3qNW5vrt4Eej8CSqDVZWDVcPyX-5Yp7pdXUCxamAX6MjMcTpHN-9Cl_26jLTqr535ra0x9Ia9qw2Igb5QWnmEyZsXmyNsb4_DksT1GJBCsJTLGFmOREIqVDkI4aMZOTmC4uH98SgZH3BG8F6RjMlEqFISOavgKTn_-xfDoUtZoyi8NvVoJxmPduqA42ifTFafyn8AEfCERQ=="
                }
                turmaRepository = component "TurmaRepositoryAdapter" "Implementa TurmaRepoPort com persistência relacional SQL." "Driven Adapter / SQL" {
                    url "https://kroki.io/plantuml/svg/eNrtVttuEzEQfd-vGIWHBEFbUgRCqyi0FAqVCiqk4qVU0ex6Eqx6PYvtTSi3n-FT-DFm3aRsc2nLK8J58Mrn-MzJ-DjZHR_QhaowiacAnkp0GNiBZUtJ4BICQ8YhcAFKO8qDZpv4M21rYgEZ5mdjx5VVe2xk2539OBoM_xEVT7UdwwiNpwaiSg3dJw-aKzTCyoR9tuENFgStAVo_IKdHrdWsgf5C0N1ugKUYwjENwrkhGLFR5JbRZze6nhPZicCM9DCOZVI0EutlUq-B5wa9v7lWpL0ilEq3JF9vC53j6bVg7XhG2I6jQbAcVvRnt_4sspouHseRJLOeQOu4cgW-o5K9ljyd7yosA7kWoIfybDwMNTx0l_gQLwjwNQEZ2srzCHOCS50jdmGG1uMeeDQTdJ2olF7w7kIKR44L7ak3Ya36DXpW-RydqByojlYp-OAklc0dUQK-ga2MWblzj5UecyeP01zhPpSSUFZ8SEFP-G-Eja5vX7TkxZNPwUkM2JrzmcjJ6ZLMyemywjEr9J1bUaWYcEbkPbtOOX86WN-PNSK7prL8GmVPXhnx3MF64RY635M4xRzD6pCALkpDBdng1x7_BqhMSjzHgBl62jNa6P_D8S-F4-rZXrn6yumJ5CSFtv9kdKC29K8tKQpjR77djEGEnzaS0gDL8RGzqcF6bhpY_PnhaaP8D9AK5l-lsXpx8qsQpX2uS6MtrkJnCRmaGJGVjPlRDBcrz_yuuUcbG31odVuLnUyBPlNeBYTB28Pr9m9u9v80IIUCS9II8U4lUjkXlrwOwAfb8_JHnHYf9XtZX-4BwXtN0xQGEgiScMvCS_Lh10-GFz5ng2JtTc3eVtbvbdVy_WSHrKrfTH4DfILa9Q=="
                }
                matriculaRepository = component "MatriculaRepositoryAdapter" "Implementa MatriculaRepoPort com persistência relacional SQL." "Driven Adapter / SQL" {
                    url "https://kroki.io/plantuml/svg/eNrtVk1v1DAQvedXjJbDFsG2bBEIRau0pbSABKiwFRdAq0k8G6zanmA7u7R8_BnO_Ir-MZx02_W2223FiQOTQyK_5zcvM3acbefR-lqrxJEHRxVa9GzBsKHEcwWeIWfvWYOQlgov2STuSJqGqCHH4qi0XBuxyypMu7PfRsRwn1HwVJoSxqgcRYioJPSfPIhHaIy18vts_BvUBJ0hGjckK8ed5ayhPCHob0ZgFQxhSUN_rAjGrATZq-jTG12fE9kGgRnpYRtXSa2RNl8e8kV4odC5m3O1tBeEIdMtyattobU8XQk2jmeEzTYigmG_pD47zXWZFbt43EaSzGoCndforSxqhe-oYifDmjreEVh5sh1AB9VROdLnlJG94IzwjATfEgghTXgeY0GwoHfA1s8YTdwDh2qCdu1CMZ3z70IKB5a1dDSYsBRZNA19jUqe_MXMvHYF2uBjR9WG9w5rq3ENm-eXIgUXFEx5H3wzPB-IBS-ywHcwtVKxuJLNrgziZ7K3UfnwaalA6-6yr1sLHLJAt7aS_iNpb-2yhOt7DlJXijQZ71Z2sgciD-meocccHe0qGab87_M_1ufF9ixsRGHlJLQ7ha77oqSnbnjtblgMvrTkunEnW3granYEVuUBs2rA5h4bWPZB4Glk4SdIAecViEbb2oyWY23hr8HQywkGwNQ6D2fJHCisDN-qEemtxWkzoyv2Qq-XQaffuVzGFOgrFbVHGL59dZPG-nq2WIEUNFYkEZoVfvq7GU6ClSLQw5ENH83AhcMy7T_KBnm2y4LgvaRpCsOwAkhjOFXhOTl_-othzxWsMPhcYWCwkWeDjUYyS7bJiOYP4g8SVcGc"
                }
                notaRepository = component "NotaRepositoryAdapter" "Implementa NotaRepoPort com persistência relacional SQL." "Driven Adapter / SQL" {
                    url "https://kroki.io/plantuml/svg/eNrtVc1uEzEQvu9TjMIhQdCWFIFQFIWW0kIkVJWm4gIomt2dBKtez2J7E1p-XoZH4cUYb9LKTTdtTpyYPazl75sfzzeW95xH66tCJ448OCrRomcLhg0lnkvwDCl7zwXkylLmFZvEnSsTiAWkmJ1PLVcmP2Atbg-OaosY7gvmPFdmChPUjiIkLxV0XzyJd2iClfZHbPwxFgStERo3IqsmrWbWSF0SdHcjsJSCcEojf6EJJqxzsrfRV_dWfUVkKwGWpKe13SbVhdT5UskX4ZlG5-7PVdPeEkqmDcl3l4XW8vxOMFS8JOzWFhEM-4b-7IdvlRVX8by2JFn2BFrH7PGUSnZKxuliP8fSk20BOijPp2Pxx7G9hse4wOF7AmLKyHqCGcFVlBO2fgkGewQO9QxtJ8Tp1ayH0IMTy4Vy1J-xygcRGX2FWl1uzE8rl6GVnMO8o_IeOG9lgGOPEAF-gKm0jh21CtdJHPd1ZfjwrLIFdjCsh9dhHoMP28O1cT9-Xh9yNdiGvotCNsz7M6l_9aRBo4ygilJTQca7dQptQZ5K_NfoMUVHB1oJ-79-_0K_RfsLLE95fsaHxit_0ZFbv-ibbAbHsLyt9k25bly43KqZKN-Dtvuqlae2tK8tc-Gnllw7VraGX0biR2A5PWHWAQz_uICVO8_zKPsvUDlcHTvarZs5bsbqZq3BcCbjhBlyEygYh3Oaqkjl8YhKbL4LW1sDaHVbq73rAX2jrJIxG71_d4f79vbg-sS9oBopBEtTkd5yIpkz4cmjC59M38lz1-s-G_TTwQHnBB8UiaojoVKB8i7CG3L-z2-GQ5exRqmtOWl_Jx30d0K0QbJHJg_P_1-G_J-m"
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
        academicoCore -> notaRepoPort "Notas das turmas do professor"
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
        turmaRepository -> database "Lê e grava turmas e consulta matrículas ativas" "SQL"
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
