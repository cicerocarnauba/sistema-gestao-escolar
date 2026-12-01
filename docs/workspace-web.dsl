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
                    url "https://kroki.io/plantuml/svg/eNqNVd1O21AMvs9TWN0N0xgMpk1TVFX8DMbQBtXasYttQm7ipkdNjsM5JxSY9jS7mLTX4MXmk4aSpi3gSq0af7a_89k-2bEOjSuyNLDkwFKOBh0b0KwpcJyDYxiwc5xBrAxFTrEO7FhpD8xggNE4MVzoeJ9TCXt2WFoNYUcY80TpBIaYWqp54lzB1rtX9Sc0xCJ1h6zdCWYErR5q2yOjhq3lqJ66IdjarjlzIYQJ9dx1SjDkNCaz6N17lPUdkI0kqECvS1sElUTKegOpV_NHKVr7eK0SdkQolZ4IfpgWGsOTB52ecQXYLq0G0OyW6LPrP01UncXb0oKg0gRau4Uj7VSEt39v_zAc9fvdFqCFfJycY-FG55GQMJymZOBXAGJKOzJDjAhmsearLdAo7rJxFcrbC6ArigqZ3DUhVLhwMeKjf_4cQugazpSl9gLitHAC6ZRJfwcNBmeYqhhNn8ekVxd33h2CdUbm2xeb4vE6ZYzricuueZKj_eapvb0EbLKDcLkKNRopJ0qvGboI4QtdFGTdOhiy_p_NWVtaB01XIs6JfB8WutzduiSXrOLOcpqfVRynNEFDczQva7JIoqZKNXL3B2owPH8SRU9tTnGVKNOV5ii7lpc_oZxVbhadXkP5PP3-0wdWdY5QC3-zvLmfvHAV8H3_dK63Kva0h0I8lrG-620NYEmPcN6xqsD0iM0KrhJvIXMx63zVb8lQZCzx9Sp-88CoZOSAh41ezZIdTCc0ZtCycoadXzz5oUT6ZQGFqZ2BY7Zwv4zilbPf_stUxEBy2QL6rk_XeKMMIh2XNKaEGlO9sdFZsb-hZJb24qqoZlvCatyEnMn5kah7rUVZeWNI5A3Cce_0ZBZYm2kfuLDis3p7JBgDx9_6gYgeYe6nEn7otpXXTbj1ptMedPZZlDlTNAmhp6yjDL1UH4S6v-0ObMQpGtmYJddge3PQaW_6XJ1gR7T0L9__drGHzg=="
                }
                academicoController = component "AcademicoController" "Gerencia usuários, turmas e matrículas. Para o aluno, GET /turmas lista as turmas em que ele tem matrícula ativa." "Express / Driving Adapter" {
                    url "https://kroki.io/plantuml/svg/eNrVWFFv2zYQfvevOHgv3do0S4cVg2B4zbym69A5Qd3tZRsKWjp5RCieSlJN23W_Zj9lf2wnRlJoibGFwH0oA8Sw-N3dx-Pd57OfWCeMqwo1sejAYimMcGRAk8aJoxIcwZqcowIyaTB1kvTEXkpdAwtYi_RyY6jS2YIUm31x5leAsH-JjK6k3kAulMVgJyslnHz3dfgEc1Epd0baLUWBMF0JbVdoZD6No1byA8LJo2CzZEJigyv3XiHkpDI0w90f9rJugWTYQQP6xq8hyBPx8dYcL9hPlbB2fywP-wkFRxoJ3k1LGENXOzdrxg3gkV8BQJOL5Oe0_uujQhaP_ZpMmpzA9DTlAxUypQUHM6QUmikIC-Xl5rVo916n3Sb8PQFeUjs0uUgRFiIT1hlhfrWVMJIuyLgGVK_7gO8wrbh67zGpyiUDg-f14wdgSclUOsGOE1jdvDmtHGonmQp9CQlcGCqkxVlj_BJtVdB55djH3Af9Z9Ij-ELWvdPg7e30cqn4jBdsJRXH8a_wETi7mEuN2SEo_v7nLSQXRgrzqjKF2J-_Dnq3zHnTEXnjgrDcv02svYlL-gZn_vHOyLem4xfhjEwrJcypqvT-murh75aYzsmIcuqwO_Jy1_A_ohOK5VjsSdI1k-Z2DOVoLZnb6ZQt5HmWADcga_3daqeLFeXnlQ8ishKwOoK0JwKQRIUksFBbbcz4YV-H_rsmgaTXXCFqu2IhiRX9gEMv4x2VyE0EtsV2iUISK_JBrJs668Jsl15w0yVZ16TjnsE3CbzENxVabgSDtn5nSz4dPgCN77hnlvz_rNJ-VAjv-C3JbB643WDr1R7Sbc3WZ-zAXK9v4ZM47a720HnorvTAtG9K5TCOBxI0UPQt6ZEZtEoTPE0pkxuK7WTSprJUUovYbskDJmX0Ap18GzUPBG7n9pIK_H4bET9YT-g-07NdI0QtMbWIeK3xx2vlO0DxvOiVZsmvW9uDBPXdjEiOZm6x51gInrQiG51kRi8r9hHz8OE8PpByNZ-vXsFx1SjZTg-RiTGBZ0_HmvdmuTa08xqy2zIycjWRr63rT6ycDOeR6prhyWvEQWITQuO1qxu0xwWOoRibzNoTdvc1Jr29CaohNNLFUHe4QriHhJIfBPy8Ol_uN-93d9RDFHl0NIfpV9NhDyRtm3XHyLhWuF5TUdaqCn_omeXvwsnJt_PZer6gDOE3iVc8enFOuA_4SzM8Y4X-71-CpzYlTjOPApFjzI7X89lx7Ws-eYI6q38Z-B_NdmeK"
                }
                avaliacaoController = component "AvaliacaoController" "POST /notas e PUT /notas/:id lançam e editam notas. GET /boletim retorna o boletim do aluno." "Express / Driving Adapter" {
                    url "https://kroki.io/plantuml/svg/eNrNVttOGzEQfc9XjOgLqJQAVatqFaVcBBSEADW0faAITdaT1MLrWWwvt7Zf04_oe_tjnV02YJJtoBIPdaQo63M8c2Z87OyKD-hCkZmWpwCecnQY2IFlS63AOQSGPofAGSjtKA2abcufalsSM-hjejp0XFi1zkaWPdusRsTwX1DxhbZDGKDxFCEq17D0ZjGeoQEWJmyyDXuYEcz00PoeOT2YaWb19DXB0nIE5iIIh9QLV4ZgwEaRm0TXHlQ9IrKTADXpZTUmSZWQKl9f8kV4atD7h3NVtHeEkumR5Omy0Dm-mAqWimvCcjUiguXQ0J_V8jPOilW8rkarVfcEZlbP0WhMkdclmWNjyM0AeshPhyc4wk7SWxC-tkCGtoHcAFOCXbQpuj0OeMAu1HA5ngNdUlqIb2dFThGSiLpdTsyDZ6NTHVCCJdC7e1gtAtmgU7HkHCRw4DjTnjrlyv0iyNJuleV7a0yL1ODFcujW2FDQ2d8VoSksb6sEfHBi-n-Wsh0oq5PcKDo6vqep2n9oaG4k5wWY24ZAMtbIiJWOVSXcpkKjMnP2oQw06-gsgfd0VpCXdjvy5ZPPZTXNg6VL2ZQ9-d4sbHVjxBWes1bdOGbx5CGHFGr9TxN1wg9jhrtnBVvOqrcwskBcquMBec8u2vxt1cQMhcuwGaod1giNbNEECiYHNQFbZH25FBvrujsI90rS_5PGiRNyT-oUUSkrPeTDktAEK-1TnRttG9Fc_oVY8a6kPW-UXm67F6BsoTisyPjoOIIzUhpvK4Nv8sOYCPc6FHVXevXPVbEHZWKSuA9NJ39hoTt-W4qL93uH0L5R9esnHHwYPbUTraaGarzsEtjakAj9m6lHSrk5HAlkQkAQxztUCLM7nw6l4j6rq7mpgSI3SsNlA4R2jbDT29-D2eXFpfby4uL0CJNeaQokQaS7KeblDQCfbcfLa0Wy9Krb6XfXWRF81HRR7ouXcCjvH7Alt8nvHwwbPmWDTu7SBgWddr_baZexuq0Vsqp8yfoDouUSsQ=="
                }

                # Faixas 2 e 3: Núcleo Hexagonal (Casos de Uso, Domínio e Portas)
                group "Núcleo Hexagonal (Casos de Uso, Domínio e Portas)" {
                    securityComponent = component "Security & Auth Core" "Portas AutenticarUsuarioPort e ValidarTokenPort; valida credenciais, token e perfil de acesso com a entidade Usuario." "Input Ports / Use Cases" "Core" {
                        url "https://kroki.io/plantuml/svg/eNq1V1Fv4zYMfvevIDJg6LC1t96wYTCC4Lruujtg1xTNci_bUCg20wiRRUOSr5fe-mv2tP2N_rFRspLasdO0B0x9ichP5EeKpNVX1gnjqkIlFh1YLIURjgxo0pg4KsERzMg5KiCXBjMnSSd2KbUHFjAT2fLaUKXzU1J87IuzsBoIuxA53Uh9DXOhLDY0eSnh-MdvmxKci0q5M9LuXBQIg4nQdoJGzgf9qIm8RTh-2VCWTEhc48StFMKcVI6mq_1pL-s1kAwbiKDvwuqCApHgb8b-GvpMCWv3-wqwNyjY0xPBj9MSxtDNo0rPOAJehtUAaHI9-Tnxf9uoJosfwkqSmBO-OswqI90KvoSTyi3glAwOQFgol9dXNiqvBKuuMlbBpwR4Se3QzEWG_hBqJzNhprYSRtIFGRdRfn0N-JGtcPUeMKnKpd0Tb738K0jhwlAhLQ47iHHlGDIKRu-SLQbvhZK5ML_REvVu586rU7DOcI17ZzVerBSJvGk43FyX5NTiqbAIsigVFqyze0M_hKqWX2JJ7HH6sPPIBs6nl_vng-RwQoLWuxbu_0plHXEzjT3BPpLlz-D_zNsYsEky8lZkgqLlI2dDmXY1MBwWlFcKR6N2KSwuuGKkCpHQQRk2KVR6qelGexK1CKSFGtk4_KEOf0JKZtIJLr4D-_A7hYZik_Kc4C82z3NQasz5t66U-qb2YtlDIR0TsSkYHiqk1Sq6_f1PT6bfYn8L7PDejF7msM53QxojTpsBR-s9iT06Gu1ylcYMsR8vy3lKAkbzwVxfeXl7PW7Ylv-WsOE1P3YQKibZN3xC_W_F7RHzwNL0pcCiXoi24m6vn7qLWo4CwT4HcQg0B4Ctimii318P8AmXqanAPjkWItxxR1EIlmSVEs8sjQeizbZtMbTV7FlUHvFWj4CYkl1pgE--icbcRHe7MtIPaTPqx3Tz1I8LpfRG2MUe3FawO0BkbSVrxGZY1Vs_HmZECoXuJiraHA7dqmyPwMHJz-_eng8e9heX47PXk8n4siE7-XV6Ph5sDYL-T2Fs374O9DMtwxl-hoFY7jyNDU_x2_0Wppv-2owNEbsaQd3_C_SUOdSq5M0046NRFOKRcQC3wIeHo3XSU8j4yXb_TxFQa2ItQH2tCec2E6V_pcMfemj5fZwefz8azkanxJPzvcQb_gJI67g8-SENv6B1938TvLYZKWH4k9v3bhu-mI2GL7yxUfIKde7_XfgPCAf7uA=="
                    }
                    academicoCore = component "Gestão Acadêmica Core" "Portas CadastrarUsuarioPort, ListarUsuariosPort, CriarTurmaPort, ConsultarTurmasPort, ListarTurmasProfessorPort, MatricularAlunoPort e ListarMatriculasPort. Valida permissões e a unicidade da matrícula. Entidades Usuario, Turma e Matricula." "Input Ports / Domain" "Core" {
                        url "https://kroki.io/plantuml/svg/eNrFWM1u4zYQvvspCPeStOuk2aJFYQTGut6ku0ASB3HSS1sEY4m2iZU4Akk53ezu0_RWYJ8iL9YhRSmyrR8nSDbKwZH4cWb4cebjSG-0AWXSOOpobpjmCSgwqJhEyTsGE2aQTdEYjFkoFA-MQNnRH4S0wJhNIfgwV5jKcIQRTfvu2F0lhF5AiDdCztkMIs1LI2Ei2MGvP5af8BmkkTlGac4g5qw7AaknXIlZtxo1EbecHbwuDSYUEMz5xHyMOJthFHK1Ofpba9Q5EBUZ8KCf3LUJcoE4f1PyVxoPItC63ZeDveNAnrYEN4cFSuFN46CN2ANeu6sEkGgq-Bnav3VUOYpf3NXpeE5Y93euzd2_yIYBhHf_xSIANkLFuww0Sz7Mr-c0DngNNMzt6HVAo-xTh9ElpOFqBgFnIwhBGwXqSqegBJ6jMh5krx8Y_4cHKaXwDkWWmv7GhPf28SumMRKBMECG-2xyfzNMDZeG3Ie4y_rsXGEsND_0ky-4TmMcp4ZsDJzTL521AE-ELSCP1_XhzURkFJ7TLBGRH_fLPjOimM-E5OFThPjn3zVBjpQAdZmqGNr5K6CPY85N3YK3EUpNRex9tRLXX59w7B43eq6l4xSMEkEagRpGqWzPqTX844gpjGyRTp4ThTOuNar6AJMc8j7sM0p7ktnH7Vjhq4W6LL5iLQ379lh63nIDEZ0ZUBmJk7-NIr_SfASaMxEnEY_JvG4Tjh5L8_pJkMK4ur-zyBIOUrOgI2gpaPV9Nry_W8G9lBBlfKyKUAUbjSq1LRcvq2Z-5wt5qtrzOpnrMZOJg1vfZf7_2k4_mIVvIpl-3avqV7X4RkF9JgaeTJzLebymfrXp3KyS2604zmXH407L949ip2d7o9zcmf-3jr9vpN9ldu-1u5bYWnl_GF_PknHPeaysnfMV_DR3DtunyNOm5gt0LBlhfoErDYAIWZ7K7JOit5qxjD5-KQEkxrwFwmOg86QZU9DTgtNcLuAd6EULLskOseI0qwah1qnIEDvJyvFnmZsiRhzkJlFuF0r3RbmWQS4RHsZlgKGYYwsoFDoQSSQktFMgMMQTbsSyzWhJubZFHl0KY1OySvUa2SsS8WHkgEv9NpQrxRYUdYFECazF6LeATv8QjmIafAuG1yQ0yerQmtjZrTTCZcAV9YpueIkiLJNg37WZEvOFYThrPCMLi2PNAtCoWchJk5B-aBJb2qksWEBMb_BLiEQIqiQDxWyaRJKAStzS2zn6dneP5M---7Ol_R5DYqFoB6xshPQCz7ivn73CyJCSM2sKyJ7XXmvZ8a29e4b36WE77VyGMjNchm7xGQ2uhliv93mQ6457XHCwOVT3mrC3V-CIbruB3vh-qTCtgeq-em26X2XmcaM9teCssL0nTtsgXTKbrByyidX9XXm267WAJEh5rksh1rRMK87z3fBuX2X1oV1q0w93fYsuGd3sFKy905LuRi6hrBLffXVAsqJ5Srt799WuETNzNefqurU5ZRelIb1FUEbarHKTs_i733dpfwese9Atce-XQozCiiDtnF-Mj48mk_HF7moANXbycJ2hXDZ2hidXZ-MmAzm1K9O9nnSoeANI7OdS9pc81OKW9w9-HhxOByOkKvhD8Bs6g4k_OutsWeSfy450gHZJPVbzAe1wfzo43Lf2Bp03VCH20-3_RuRMmw=="
                    }
                    avaliacaoCore = component "Avaliação e Notas Core" "Portas LancarNotaPort e ConsultarBoletimPort. Valida a nota, a titularidade do professor e a matrícula ativa. Calcula a média e a situação no boletim, acessível ao próprio aluno. Entidade Nota e objeto de valor Boletim." "Input Ports / Domain" "Core" {
                        url "https://kroki.io/plantuml/svg/eNq9V81u20YQvuspBurFRWunTpGiIAQ2imK3AmLJsBJf0sBYkSNla3KH2F3KdVw_TQ9BDz31EfRinV2SNiWtZOWS1WXF-Wbmm7_l8qWxQtsyzzoGLRgshBaWNChS2LFUgCWYkrWUQyo1JlaS6phrqRwwh6lIrueaSpUOKGO1b079aiHMR5HSjVRzmInMYEuSFhKOf_6h_QRnoszsKSk7EjlCdyKUmaCWs24YNZGfEI6ft4QFExJznNjbDGFGWYp6U_rqSdYNkDQbqEE_-rUJ8kS8vyn7a8mTTBjztC8P-w0Fe9oTvJuW0Jpudgod4xrw3K8WQJEN5KfvfuuoNouf_Op06pxAt78QmRTLz8u_CRBGZIWBAWnsAm-K6_mV8IBE0JVywquEhXDXAV5SWdQzkSC8ESoR2mmfk7a12K3vAP_EpOTmPWBOpY1a0KF78D0YymQirWBjEUwe__RLi8rKhPvyW4jgXFMuDfac5ri0rBp7L_edNS4DUob7TuhXlKGV-XZGIisVDdMIjNXc-V9MZWgxr51UjN5_WOHkm6AV8DuDA2EQZF5kmLNFsz1xh6524gILYoejeuswLYQtdd5A3jb7NUwuOLakzBrcWfv_CvarlapKy3qZAsl5opJfEtx-yXoq5V-xd0Kz5auw0sqO8DD9BRoaLVGhaYbGkG4RGKYhpM9MWFRHGRQ150JIyDI-bSJQZT7lk32j-C6alUDkow-403zIjlV2e7-DSRi1HkoIdQhXO7izNEB-W8jQ683RxvHW0AMAYUs280noS4c8ULQgv2tUXJcsSKYhlYMHCo-Nt4-BO74-cAvcO3YybVwv9tVKROamqpnDShFNBC67xNmtbbz_4KzUqAs0ZU6bta_FnBk2UyLQ9A--r8TxSj_sU8iq_Q0EaIThOaZSPJbmL95kWRhqJKe8qvSk3vZ5gjDnOQprbCTroI6hXSmmG4VytZmlTa-9nr0tcCVP3ZOzq_7odf_sZPR23H183D-_GF_2X7cfXZysPFvx1eUjgjT3F_vja9xCJnhkjb8BbEqYR05pmTGTysbm--3oKA4pRnX3QcEnm8yACZ2eTCbjC29m2_tgT2P9N-9G44qQu_SAlvOPFmi2Se8hJ-xxhnyZEWA52VwxNpcisE1fuSMPRJV6gyHTWyg_OOAJ8JV3LpIaC9xThV7-V2hJ1aEW8hPO6fqbwDV-glPcoeIP2ggyoZafBVAJPAJWPJnwZkajppuh4EPNp4Ujyf2Ld_mvF3DTLyqDjVLLb6OdL_9xo4fVXPnb5orK4WEc6PjIfUNI_sDhbk1E4b5p4HfVM_w1ER2_iHvTeEBcsEuJN25MDb9SBavAr5x3d589MQlxWflM33bL7T2bxr1nzmDcecklcB9Y_wMdYGUX"
                    }

                    authServicePort = component "AuthServicePort" "Contrato para hash de senha (bcrypt) e emissão/validação de token JWT." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqNVFFv0zAQfs-vOIWXIehGh0AoiqKVsTGk0UYL8IRUXZJrazXxRba7qiB-DU_8jv0xbLcFtysbFymK7_vuvi9ny2faoDKLtok0GdDUoULDCiRLigx3YBhKNoZbqIWiygiWkZ4L6YgtlFjNp4oXsj7nxpY9ufQRMPQMa14KOYUJNpoCpO4E9N-8CDM0wUVjLlmaIbYEcYFSF6TEJD7MKsQ3gv5pAHbWEE6pMKuGYMJNTeo--vZR11siK9tgQ3rp4z7JG_F6pdUL8KpBrR_X8rQrQqv0n-SHbaFSvHwQdI43hFMfAUGyOTCfgXv2WaGL1z6iaDMTiAcLM7NbdysqylmZGFBDN5-O0ebHeg2MO4vA9whsCGlITbAi2Kvc4C6ewZQUqivUliBneKTdO18oTEAbZQ_ZU0ggV9wKTek6kwXVFbfOvvpH8XPwKdf-UL-SuSGU2b6dTzwnedThqmGsE_DLfL1y5etGQdGtO9Ci2hYa9w71wga-7Ee0N6GQsTMevSgPKVKLojkEdLahR3L_Ear5g7bJQ5qaVUdZFojFg3cfPwzjv-v8ZnR5URSjmyA3uP48HMVh2_3NPT7Odn8nsW6FIaA_c_J1O5xeL9s6S-ymSnP3q42sQIWdu5_gq0y1vRmS_qssLbNzrgm-CFomUAht7DDsFQLvSZu7nwwXuuIGFfT2raUnZZaeuD5ZdEaydnfkbxxRtsM="
                    }
                    usuarioRepoPort = component "UsuarioRepoPort" "Contrato de busca e persistência de Usuario, Aluno e Professor." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqVlM1u00AQx-9-ilG4BCFaUgRCVmQKVUs5QCsiuACKxvY4WWW9Y-1Hq1L6NDwKL8bYsdGShgTGB3_M7z8zO96dY-fR-lDrxJEHRw1a9GzBsKHEcwOeIWfvuYZSWSq8YpO4lTItWEOOxWphOZjyhLXIHpx1FhFuiSVfK7OACrWjyFM2CiYvnsRfqMKg_Rkb_x5rgtEMjZuRVdVoOzVT3wgmR5GzkYJwQTN_owkq1iXZ-97Xe6seQLYSoIeednYf6grp8uWSL_IXGp3bn6vDzgkl0z_Cu8tCa_l6p7OtuAeOOosAw35Lf1611yYVV_G8syTpewKjjy6gVfyBGr5k60eADprVYh7W3-dWHPNGPHCbgJgynmyFBcGGsve39ggc6iu04z5IOrAPIYVLy7VyNL1iVWaRJA-uQCuR3pZjVabgvJXdGCv6IPAdTNB6q_a0RqUvwjsUcRE0SiQyXlWqkN1t_y-oVu2ZGzeyXKVfiqJ72KL9_HUtu0u6W_frhxX_0RVVwlAC3FrZSRdG39xFgGE5TbsRale4h6mH5e_hHJklnqNb7uHWLYChBX-B2Lmg1kTftLhnObMmNHGjNjfQwUH2u21pm9TJHyAgkHkW5BUTERbYtLMNvpipk6mSTp5l0zw74ZLgk6LrFGatqEYZP_CGnP_5g-HUFazRwuPNlNPDPJsetnGy5JhM2c7XX-Ty0fU="
                    }
                    turmaRepoPort = component "TurmaRepoPort" "Contrato de busca e persistência de Turma." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqVlN9vEzEMx9_vr7DKSxGwsSEQOlXVxsRgEj8mOvEypsq9uCVaGp_i3KYx9tfwp_CP4WRXcaXdOnwPd7I__tpxctmTiCE2c1cIRRCqMWDkAJ49FZFriAwTjpHnYGygKlr2hZxbn8A5TLA6nwVuvDlgp2mPDrN1CPmOhi-tn8EUnVAnYmoLO6-fdz00xcbFQ_bxE84JeiP0MqJgp7311Mj-INjZ7QRrbQhnNIpXjmDKzlBYjb7Z2PUC5KACLfQi2yqUG8n1JlqvE68cimyulbH3hFrpgfD9bWEIfHlvMHXcArvZOoDnuGY---n5l-p28SpbUbQzgd5JE-b4hWo-5hB7gAL1-Wwck3cc1D2u1Q_XBahZHylMsSJYymqjyZ6AoLvA0M8C5S33GEo4Djy3QoMLtmbYwSeNVBhU5cj0rSlBYtAz2M3IEvATfOPc2swDNnbG_Sq_FgpPodbzyIY_ULQX_D_CzqZ_Lbck2pOUEHTT2burVuT0bEXm9GxV4YQNSv9BqBZTZkoiHPr14uvo7nncIbLvGs8fUXOqxmnPfUyOB-jcFPmVT-3tpi1tqjWwkIDrNI3POo2bDnA7_A2QsVLZ2lmPG8ClrdvE_p3WnWS7uuVDu7U1bFdapoKiMyQgXYkXvbWw0KQK63SPwjc_EL3Byp2Xw8FkqOeN4KulyxJGKUkV1PGOJP7-xfBWKnYY4NlyucH2ZDjYTirDYo-8STf5H9Pm9fY="
                    }
                    matriculaRepoPort = component "MatriculaRepoPort" "Contrato de busca e persistência de Matricula." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqdVFFvEkEQfr9fMcEXjNpKjcZcCClWqj6ojTS-qCFzdwNu2Nu57O5B2tpf40_xjzl7hbL2CBCHB8h-33zz7ewwp86j9XWpE0ceHFVo0bMFw4YSzxV4hoy95xIKZSn3ik3i5soEYgkZ5vOZ5doUZ6wl7dF5ExHD_cSCl8rMYIraUYQUlYLe6-fxCU2x1v6cjf-EJUFnjMaNyappZztrrK4JeicRWIkhnNHYX2mCKeuCbBt9s9f1mshWBFakF020SY2Rpl4m9SI81-jc_loN7T2hVDqQvNsWWsvLnWBwvCKcNBERDPst_RmGz0NW7OJVE0my6gl0PqK3Kq81fqGKL9j6DqCDaj6blGtkYgWaVILBTQISyniyU8wJWtkrRogn4FAv0HbvhdIN_zGkcGG5VI76C1bFIEpDX6NW1_-RmdUuRys-hro2PLqsbYldDL8_FCk4UTCzp-DD8eYgFryvAr_A1FrH4lqF_6CI38keovLtx1aBxt1DXwcLXHKBrruTfps0X80Qbjr3z9uoAtaV4cbKVH82-uo2foU7e3tYqy7sZD2TF1ULFE7GrAlNlJ9bhQWOSgHfoqftRUiuPQwSza3bImRyslbmJcBhJuImtEf06GgQNSWFiqyTzhIQ5Gyc7CxMJDnHKmxR-G76TvZX2ns56GeDMy4IvipapjAOSSXKooN3YvHPb4aRy1mjlSu3yvaPs0H_OCgNklMyRdjlfwGl5PKX"
                    }
                    notaRepoPort = component "NotaRepoPort" "Contrato de busca e persistência de Nota." "Output Port (Interface)" "Core" {
                        url "https://kroki.io/plantuml/svg/eNqNVNtu00AQffdXjMJLEdDSIhCyLKulaqEvpSKoL4CisT0Jq6x3rN11ojbka_gUfoxZ56Jt0yYZP9jaOWfm6Ox4Tp1H69taJ448OGrQomcLhg0lnhvwDAV7zzVUylLpFZvEjZUJwBoKLMcjy62pzlkL7cVlFxHC_caKp8qMYIjaUZSpGgXHH9_GJzTEVvtLNv4aa4JeH43rk1XD3tOovronOD6Jko0IwhH1_Z0mGLKuyG5mP-1UvQKylQJL0LsuNkGdkK5fIf2ifKnRud29OtgXQum0J3i7LLSWp1uTQfEScNJFBDDsn_DnLDyPUbGKD10kydIT6F2zx2_U8A1b3wN00IxHA6HhwMrpoJFjmCUgoYwnO8SSIOYskyFegUM9QXsQ6GmHegkp3FiulaNswqrKIzD6FrW63xtftK5EKz2vqgNVpeC8lXGNGaEC_AHTah0TtQo_jxDPdGv44ntrazzA8H21LvMafDi-erbuj1_Pl3xcbE_uQsiefedJ9-rmqrPqgfGqglUBmFmZ0a9G381jsxcKd6CWWrai3sAAJ3JxWCKvgXFWkjJpqVxDXchfHWnYoEGWjcjnsTsP2U8A1mNzG5AyOxPuvlaUYGAYnYgyE8O9KuehuKpWzMmzrKXXD8b88DBf2J5CQ9bJHRIQlGyc7DhMhFJiE7Yu_DSZk32XHr_PsyI_54rgVtE0hX4g1SiLET6T8__-Mly4kjVasS1ulh0VeXYUiuTJKZkqrP3_L_36Hw=="
                    }
                }

                # Faixa 4: Driven Side (Adaptadores de Saída / Infraestrutura)
                authAdapter = component "JwtBcryptAuthAdapter" "Implementa AuthServicePort com jsonwebtoken (JWT) e bcryptjs." "Driven Adapter / Security" {
                    url "https://kroki.io/plantuml/svg/eNrtVdtuEzEQfd-vGIWXIqClRSAURate1FJ4QBFBPCFFs7uT1MTrWdmzDS3ia_gUfoyxk0puu7R8ABNpLz7nzJm1x85hEPTSt7YIJBCoQ4_CHhw7KoQ7EIaKRbiFxniqxbArwsq4SGyhwnq19Ny75oStyp6cpcgY4QIbXhu3hAXaQBnSdAb2377MR2iBvZUzdvIRW4LRDF2YkTeL0TBrZq4J9g8ysNOCcEkzubIEC7YN-fvo8aNV3xDZa4It6VWK-6RUSPKr1C_Da4shPO6VaOeE6vSP5IfLQu95_SAYK94SDlJkBMcyMD9H8XeXlVfxJkVRbOcERh_Wclz7q06Oerk4arAT8iPAAN1qOf-2lnmV0DkqPMcNDj8K0DBOnxdYE0Strv-lqWnKXrZ4jGewJI_-HIMS3AXuhHid9h7HEMRrvz2FMUw9tybQZDNSZuqa2_gl_i_i55CGYvqhfBWzJXTl3XI-84rcTodXlrEZQ3qdbt6ifJMoE13G3jb1jVDiNffLEyTZzyLdUhfA0BSDaTtLLTkJD8zeC9AVmFHtdc_fKyuBp9873e7hvRvCA1r5FNsjKOr6ttJN9n9hbrduzrjVt6GvhhypRWOHgE4TJmSaHnK3wQbY3S1vm4911wXjEEiPzpqb9GGFpqhVoMc5fHWToAfpeP91OanKE24Ivhhaj2FmgmhdKoN3FOT3L4bTULNFr00wZD7Zq8rJXkxWFofkmvi_8geXjSMf"
                }
                usuarioRepository = component "UsuarioRepositoryAdapter" "Implementa UsuarioRepoPort com persistência relacional SQL." "Driven Adapter / SQL" {
                    url "https://kroki.io/plantuml/svg/eNrlVdtu00AQffdXjMJDglBbUgRCUeQWSgtIXEoNvACKxvYkWXW9Y3bXDeX2M3wKP8bYcapt46bwzPjB9p4zM8czs95959H6qtCRIw-OSrTo2YJhQ5HnEjxDyt5zAbmylHnFJnKnytTEAlLMTmeWK5MfsBa3W0eNBQw3x5wXysxgitpRgOSlguHDu-EKTbHS_oiNf4UFQS9B4xKyatrrZiXqK8FwNwBLEYQzSvy5Jpiyzsmuo49vVL0ispUALeleY-ukRkiTL5V8AZ5pdO7mXA3tGaFk-kvyZlloLS82grXilrDbWEAw7Dvq86i-rrJCFQ8ai6K2JtB75yq0ik-oZKdkos4f5Vh6sj1AB-XpbFItCRN7wZjgkgLfIhBTRp6nmBEEsY7Z-hav7Q441GdoB2200Yp7G0ZwbLlQjsZnrPI4cEkrl6GVSM_zgcpH4LyV-Qw92iDwHUyldafvYYFKv65eojhnlUaJRMarqcpk3u2_BdWq3oWDUj5X6T3xaB46fD98Wrr9iJpbMwxwXaVBFaWmQlS5DRXcgjyVRE_QY4qODrQSh_-9vsvCFFie8OItH0pefz6QjXPx-bJeu7dv6z25XM5LA5tbdSbNGUHffdbKU18E96V1fmbJ9cPKN_Be0JwALGfHzLoG63sAKKN8ks2pwEF3j1qd67uLF4HOn6ByWFU5WDUs_-WOdarb1QUUqwZ2gY7MHCdzdPMudNkvWPUrVH_tzG9txdAb9q42YAT0hbLKIyRvXmyOsL0dhyUZ1WNACsHSTMbIciQSMqHKQQgfzdjJETQa3o_HaXzAOcF7RTImiVClJHJWwVNy_vcvhkOXsUZReG3q8U4aj3fqgHG0TyavT-U_3f2EEA=="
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
