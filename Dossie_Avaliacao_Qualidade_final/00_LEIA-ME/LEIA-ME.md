# Guia de Leitura — Dossiê Final de Avaliação da Qualidade (TeacherMakers v2.0)

## 1. Propósito deste Dossiê Final

Este diretório (`Dossie_Avaliacao_Qualidade_final`) consolida a **versão final** do Dossiê de Avaliação da Qualidade da plataforma **TeacherMakers**, construído a partir do dossiê histórico v1.0 (`Dossie_Avaliacao_Qualidade`) e atualizado integralmente com todas as implementações, auditorias, testes automatizados, validações em navegador real e verificações em produção realizadas até **30 de novembro de 2026** na branch `release/2.0-baseline-de-avaliacao`.

## 2. Estrutura de Pastas

| Pasta | Conteúdo Principal | Natureza |
| :--- | :--- | :--- |
| `00_LEIA-ME/` | Este guia de navegação (`LEIA-ME.md` / `.pdf`) | Orientação |
| `01_DOSSIE_PRINCIPAL/` | Dossiê Executivo Final (`Dossie_Avaliacao_da_Qualidade_Final.md` / `.pdf`) | Síntese Executiva |
| `02_PLANEJAMENTO_E_CRITERIOS/` | Matriz de Avaliação, Perguntas, Plano Mestre (v1.0) e `Protocolos_V2/` | Planejamento |
| `03_EXECUCAO_E_ANALISES/` | Análises v1.0, Protocolos, Respostas, Triangulação e `Analise_Comparativa_Final_v1_v2` | Análises |
| `04_EVIDENCIAS_E_PROBLEMAS/` | `Matriz_Consolidada_de_Problemas` (XLSX/MD/PDF), `Caderno_de_Evidencias_de_Qualidade_Final` e `Evidencias_Tecnicas/` | Evidências |
| `05_FONTES_E_REFERENCIAS/` | `Referencias_e_Rastreabilidade_Final` e `Fontes_Originais/` (7 planilhas brutas) | Rastreabilidade |

## 3. Síntese da Evolução (v1.0 → v2.0 Final)

- **Problemas Mapeados (PB-01 a PB-18):** **17 de 18 RESOLVIDOS (94,4%)**, **0 Parcialmente Resolvidos**, **0 Não Validados** e **1 Pendente (`PB-09`)**.
- **Testes Automatizados Verificados em 30/11/2026:**
  - **Backend (Jest + Supertest):** `15/15` suítes e **`164/164` testes aprovados**, com cobertura nos 11 arquivos instrumentados de **98,40% statements**, **94,41% branches**, **98,48% functions** e **99,14% lines**.
  - **Frontend (Node test + jsdom):** **`32/32` testes aprovados** (0 falhas).
  - **CI/CD (GitHub Actions):** workflow `.github/workflows/backend-tests.yml` versionado e aprovado remotamente (run `46220571156`).
- **Infraestrutura e Produção (`PB-10`):** Persistência remota via **Turso (libSQL)** com fotos de evidência armazenadas como `BLOB` no banco e validadas em **restart real do serviço no Render** (29/11/2026) com SHA-256 idêntico antes e depois.
- **Única Pendência Aberta (`PB-09`):** Coleta de campo V2 com **N >= 8 professores** (protocolo, questionário UEQ-S V2 e roteiro pré/pós pareado já prontos em `02_PLANEJAMENTO_E_CRITERIOS/Protocolos_V2/`). Nenhuma evidência empírica humana foi simulada ou inventada.
