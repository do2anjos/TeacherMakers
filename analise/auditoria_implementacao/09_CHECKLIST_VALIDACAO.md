# Checklist de Validação Individual — TeacherMakers

**Data:** 28/11/2026 · **HEAD:** `9ff22eb`
**Uso:** marcar cada critério após nova execução. Status atual preenchido pela auditoria; coluna "Revalidar" em branco para uso futuro.

**Legenda:** ✅ atendido · ⚠️ parcial · ❌ não atendido · ⛔ bloqueado · ❓ não verificável nesta auditoria

---

## 1. Problemas Consolidados (PB-01 … PB-18)

| ID | Critério de aceite declarado | Status atual | Evidência | Revalidar |
|---|---|:---:|---|---|
| PB-01 | 100% de recusa de payloads anômalos; zero órfãos em 100% dos testes | ⚠️ | Transação e reconciliação existem; WAL/compensação alegados não existem; 62 testes atuais | ☐ |
| PB-02 | Lighthouse ≥90; contraste ≥4,5:1; teclado sem armadilha | ⚠️ | CSS compatível; sem relatório anexo; quiz sem teclado; 2 `<h1>` | ☐ |
| PB-03 | Sem sobreposição; campos 100%; alvos ≥48px; tarefa <5 min | ⚠️ | 48px e 100% confirmados; tempo não medido | ☐ |
| PB-04 | 100% dos novos usuários clicam no Módulo 1 em <10 s | ⚠️ | Badges e bloqueio implementados; teste cronometrado ausente | ☐ |
| PB-05 | Modal centralizado, foco retido, protocolo/data, fecha só por ação | ⚠️ | Modal e protocolo confirmados; retenção de foco sem evidência | ☐ |
| PB-06 | 0% de conclusão indevida da introdução em novos perfis | ✅ | `userModel.js:22-37`; testes em authFlows/qualityFlows | ☐ |
| PB-07 | QH UEQ-S > +0,80 e catálogo pedagógico validado | ⚠️ | Catálogo validado (4 emblemas); nenhuma resposta V2 | ☐ |
| PB-08 | Respostas pareadas gravadas; pré-teste obrigatório antes da Aula 1 | ⚠️ | Gate implementado (403); pareamento ausente; status RESOLVIDO indevido | ☐ |
| PB-09 | N≥8 sessões gravadas, >90% conclusão, <5 min, 1º clique <10 s | ❌ | Protocolo pronto; nenhuma sessão | ☐ |
| PB-10 | 100% de dados/fotos preservados após cold restart | ⚠️ | BLOB no código; restart narrativo; Blueprint ainda pede disco | ☐ |
| PB-11 | ≥80% de cobertura nos fluxos críticos; 100% dos testes aprovados | ⚠️ | 92,21%/62 testes aprovados; 3 arquivos sem threshold | ☐ |
| PB-12 | Logs JSON com status, duração, correlação e exceções | ✅ | Winston + X-Request-Id + teste | ☐ |
| PB-13 | Caminhos corrigidos; proteção anti-sobrescrita da matriz | ✅ | `--dry-run`/`--force` nos scripts | ☐ |
| PB-14 | Equivalência comprovada; diretórios legados removidos | ✅ | Diretórios inexistentes; 6 suítes ativas | ☐ |
| PB-15 | Fonte canônica declarada; hashes catalogados | ⚠️ | Canônica declarada; hash divergente no README | ☐ |
| PB-16 | Workflow versionado e executado no remoto | ✅ | Arquivo versionado; check run `d1471e5` success | ☐ |
| PB-17 | 0 vulnerabilidades high em produção | ✅ | Lockfile conferido; audit 0 (sessão anterior) | ☐ |
| PB-18 | Working tree limpo e commits temáticos | ✅ | `git status` vazio; HEAD `9ff22eb` | ☐ |

---

## 2. Requisitos Funcionais (RF01 … RF15)

| ID | Critério | Status | Evidência | Revalidar |
|---|---|:---:|---|---|
| RF01 | Cadastro com 4 campos obrigatórios | ✅ | `authController.js:10`; `authFlows.test.js:54` | ☐ |
| RF02 | Login por e-mail/senha | ✅ | `authService.js:31-58`; JWT | ☐ |
| RF03 | Onboarding no 1º acesso | ⚠️ | Existe; "obrigatório" do pré-teste não é exigido | ☐ |
| RF04 | Dashboard com progresso percentual | ✅ | `contentService.js:45-142` | ☐ |
| RF05 | Bloqueio de módulos/aulas | ✅ | `assertModuleAvailable`; 403 testado | ☐ |
| RF06 | Player de vídeo + resumo | ❌ | Placeholder; sem `<video>`; `resumo` ausente no schema | ☐ |
| RF07 | Marcar vídeo e resumo concluídos | ⚠️ | Vídeo+quiz OK; etapa resumo inexistente | ☐ |
| RF08 | Quiz interativo | ⚠️ | Funcional, mas vaza `correta` (P-01) | ☐ |
| RF09 | Só avança com acerto | ✅ | `completarAula` exige todas corretas | ☐ |
| RF10 | Roteiros passo a passo | ✅ | Etapas ordenadas testadas | ☐ |
| RF11 | Slide dinâmico com links do Drive | ⚠️ | 9 links válidos, mas hardcoded | ☐ |
| RF12 | Diário ≥100 caracteres | ✅ | Validação front/back (divergência trim) | ☐ |
| RF13 | Foto obrigatória com validação | ✅ | `imageValidation.js`; multer | ☐ |
| RF14 | Status e datas persistidos | ⚠️ | `data_conclusao`/`data_envio` presentes; "data de início" ausente | ☐ |
| RF15 | Certificado nome/carga/código | ⚠️ | Backend OK; UI estática; 2ª emissão → 500 | ☐ |

---

## 3. Requisitos Não Funcionais (RNF01 … RNF08)

| ID | Critério | Status | Evidência | Revalidar |
|---|---|:---:|---|---|
| RNF01 | Cliente-servidor / REST | ✅ | Express + front estático | ☐ |
| RNF02 | SQLite com FK rigorosas | ⚠️ | FK no schema; Turso (libSQL) não medido | ☐ |
| RNF03 | Hash bcrypt | ✅ | 10 rounds; teste | ☐ |
| RNF04 | JWT em rotas protegidas | ⚠️ | Funciona, mas ReferenceError sem segredo e token órfão | ☐ |
| RNF05 | Responsivo mobile-first | ⚠️ | Breakpoints presentes; capturas não anexadas | ☐ |
| RNF06 | Carregamento ≤3 s | ⚠️ | Baseline 0,5/2,0 s; sem medição pós-V2 | ☐ |
| RNF07 | Upload ≤10MB, JPG/PNG | ⚠️ | WEBP aceito; erro em inglês | ☐ |
| RNF08 | Sem IDs explícitos em URLs/botões | ❓ | Sem critério mensurável | ☐ |

---

## 4. Achados de segurança e interface (checklist de correção)

| ID | Critério de aceite para fechar | Status | Revalidar |
|---|---|:---:|---|
| F-01 | Nenhuma API de conteúdo devolve `correta` | ❌ | ☐ |
| F-02 | Sem JWT_SECRET → 503 controlado; token órfão → 401 | ❌ | ☐ |
| F-03 | `<aside.sidebar>` em 9 páginas com item ativo | ❌ | ☐ |
| F-04 | Onboarding exige pré-teste concluído | ❌ | ☐ |
| F-05 | 9 páginas aplicam `theme=dark` | ❌ | ☐ |
| F-06 | Etapa da aula persiste após reload | ❌ | ☐ |
| F-07 | Quiz operável por Tab/Enter/Escape com aria | ❌ | ☐ |
| F-08 | Certificado emitível/consultável pela UI | ❌ | ☐ |
| F-09 | Blueprint declara `DIAGNOSTIC_QUESTIONS_FILE` | ❌ | ☐ |
| F-10 | Síntese da matriz soma 18 | ❌ | ☐ |
| F-11 | Hash do README confere com arquivo real | ❌ | ☐ |
| F-12 | PB-08 reclassificado como parcial até pareamento | ❌ | ☐ |
| F-13 | Evidência do PB-01 corrigida (sem WAL/compensação) | ❌ | ☐ |
| F-14 | Contagens de testes unificadas em 62 | ❌ | ☐ |
| F-15 | Nenhum `innerHTML` com dado da API | ❌ | ☐ |
| F-16 | Swagger com paths documentados | ❌ | ☐ |
| F-17 | `updateSummaries`/`migrateUploads` funcionais | ❌ | ☐ |
| F-18 | Nenhum nome/denominador hardcoded | ❌ | ☐ |
| F-19 | Foco gerenciado em modais e review | ❌ | ☐ |
| F-20 | PWA com ícones corretos e service worker | ❌ | ☐ |

---

## 5. Casos de teste V2 (TC-14 … TC-23)

| TC | Descrição | Situação declarada | Status real | Revalidar |
|---|---|---|---|---|
| TC-14 | Anomalias multipart / zero órfãos | Planejado | ❌ não executado | ☐ |
| TC-15 | Lighthouse ≥90 e contraste | Planejado | ❓ sem artefato | ☐ |
| TC-16 | Tablet sem sobreposição, alvos 48px, <5 min | Planejado | ⚠️ parcial | ☐ |
| TC-17 | 1º clique <10 s no Módulo 1 | Planejado | ❌ não executado | ☐ |
| TC-18 | Modal de sucesso com foco e protocolo | Planejado | ⚠️ parcial | ☐ |
| TC-19 | Novo perfil sem conclusão indevida | Planejado | ✅ código verificado, TC não executado | ☐ |
| TC-20 | Preservação após cold restart | Planejado | ⚠️ narrativo | ☐ |
| TC-21 | Cobertura ≥80% nos fluxos críticos | Planejado | ✅ 92,21% executado nesta auditoria | ☐ |
| TC-22 | Pré/pós pareado e cálculo de ganho | Planejado | ❌ não executado | ☐ |
| TC-23 | N≥8 sessões de usabilidade | Planejado | ❌ não executado | ☐ |

---

## 6. Regras de revalidação

1. **Não marcar ✅ sem evidência anexada** (log, JSON, screenshot, commit ou output de comando).
2. **Parcial nunca conta como concluído** para fins de percentual.
3. **Requisitos BLOQUEADOS (PB-09, P-13…P-15)** só mudam de status com coleta de campo.
4. Após cada revalidação, atualizar `02_MATRIZ_RASTREABILIDADE.md`, `08_RESUMO_EXECUTIVO.md` e a matriz canônica — **não sobrescrever este diretório de auditoria**.
5. Este checklist é um snapshot de 28/11/2026 e deve ser preservado como evidência histórica.
