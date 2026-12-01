# Fontes, Rastreabilidade e Referencial Bibliográfico — Dossiê Final (v2.0)

## 1. Matriz de Rastreabilidade Completa (PA-01 a PA-07)

| Pergunta | Dimensão | Protocolo | Evidências v1.0 + v2.0 | Problemas Associados | Situação Final |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PA-01** | Qualidade Funcional | PT-04 | `Checklist API.xlsx` + 164 testes Jest + Restart Render/Turso | PB-01, PB-10, PB-11 | **Atendido e Validado** |
| **PA-02** | Usabilidade Heurística | PT-02, PT-05 | `Inspecao_Visual.xlsx` + 768 medições tablet + `modal-focus.png` | PB-02, PB-03, PB-04, PB-05 | **Tecnicamente Resolvido** (coleta V2 pendente em PB-09) |
| **PA-03** | Learnability | PT-01 | `Learnability.xlsx` (3 respostas) + `PB-06` corrigido | PB-06 | **Totalmente Atendido** |
| **PA-04** | Experiência (UX / UEQ-S) | PT-03 | `UEQ-S.xlsx` (9 respostas, QP=+1,19, QH=+0,31) + 4 conquistas | PB-07 | **Resolvido no Sistema** (UEQ-S V2 pendente em campo) |
| **PA-05** | Qualidade Pedagógica | PT-07 | `Pre_Pos_Teste.xlsx` + banco oficial `diagnostic-questions.json` | PB-05, PB-08 | **Atendido na Estrutura** |
| **PA-06** | Acessibilidade e Performance | PT-06 | `Performance.xlsx` + 27 estados Edge/`axe-core` (0 violações) | PB-02 | **Resolvido (WCAG A/AA auto)** |
| **PA-07** | Eficácia da Aprendizagem | PT-07 | Pré-teste pareado implementado (`PUT /answers`, `/pareamento`) | PB-08, PB-09 | **Infraestrutura Pronta** (coleta pareada pendente) |

## 2. Integridade Documental e Hashes SHA-256

- **Matriz Consolidada Canônica (`analise/matrizes/Matriz_Consolidada_de_Problemas.xlsx`):**
  - SHA-256: `9e866db1da7a9a2498dc4ef0e33e91b88249bade01b2fde811450dac9243214d`
- **Política de Governança (`PB-15`):** `analise/matrizes/` é a fonte canônica viva; `Dossie_Avaliacao_Qualidade/` é preservado como snapshot histórico v1.0; `Dossie_Avaliacao_Qualidade_final/` consolida a entrega final v2.0.

## 3. Inventário de Fontes Primárias de Dados (Subpasta `Fontes_Originais/`)

1. `Avaliação de Primeiro Acesso e Aprendizagem Inicial (Learnability) — TeacherMakers (respostas).xlsx`
2. `Ficha de Teste de Usabilidade — Tarefa Crítica (Módulo de Atividades) (respostas).xlsx`
3. `Questionário de Experiência do Usuário (UEQ-S) (respostas).xlsx`
4. `Checklist de Avaliação Técnica e Segurança da API — TeacherMakers (respostas).xlsx`
5. `Ficha de Inspeção Visual e Percurso Cognitivo — TeacherMakers (respostas).xlsx`
6. `Registro de Auditoria de Desempenho (Performance) — TeacherMakers (respostas).xlsx`
7. `Avaliação de Conhecimento em Cultura Maker e Pensamento Computacional — Pré-teste (respostas).xlsx`

## 4. Referencial Normativo e Bibliográfico

1. BRASIL. Ministério da Educação. **Base Nacional Comum Curricular (BNCC): Computação na Educação Básica**. Brasília: MEC, 2018.
2. DENZIN, N. K. **The Research Act: A Theoretical Introduction to Sociological Methods**. New York: Routledge, 2012.
3. ISO/IEC 25010:2011. **Systems and software engineering — SQuaRE — System and software quality models**. ISO, 2011.
4. LAUGWITZ, B.; HELD, T.; SCHREPP, M. Construction and evaluation of a user experience questionnaire. **USAB / Springer**, p. 63-76, 2008.
5. NIELSEN, J. **Usability Engineering**. Boston: Academic Press, 1993.
6. PAPERT, S. **Mindstorms: Children, Computers, and Powerful Ideas**. New York: Basic Books, 1980.
7. RESNICK, M. **Lifelong Kindergarten**. MIT Press, 2017.
8. SCHREPP, M.; HINDERKS, A.; THOMASCHEWSKI, J. Design and Evaluation of a Short Version of UEQ (UEQ-S). **IJIMAI**, v. 4, n. 6, p. 103-108, 2017.
9. W3C. **Web Content Accessibility Guidelines (WCAG) 2.1**. W3C Recommendation, 2018.
10. WING, J. M. Computational thinking. **Communications of the ACM**, v. 49, n. 3, p. 33-35, 2006.
