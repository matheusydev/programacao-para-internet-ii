# IA.md

## Tarefa: ambiente do gate no Windows · Trilha: ARQ · Rota: chat
- **Ferramenta/modelo:** Claude (claude.ai)
- **Prompt:** colei a saída de erro do `npm run gate` e pedi o diagnóstico.
- **Plano editado?** não se aplica (rota chat).
- **Evidência de pronto:** <cole a saída do gate que voltou a rodar> e
  `git diff gate.sh` vazio.
- **Revisão adversarial:** não houve.
- **O que EU decidi:** dois problemas de ambiente, nenhum de código.
  (1) O Git no Windows converteu o `gate.sh` para CRLF e o bash falhava
  com `$'\r': command not found`. Resolvi com `.gitattributes`
  (`*.sh text eol=lf`), sem editar o `gate.sh`, porque a régua não pode
  ser alterada. (2) O `bash` encontrado era o do WSL, que rodava o Node
  do Linux sobre um `node_modules` instalado no Windows (erro de
  binário do esbuild). Resolvi com `npm config set script-shell` apontando
  para o Git Bash, configuração do meu usuário, fora do repositório.

## Tarefa: ARQ-1 — Repository de Patient · Trilha: ARQ · Rota: chat
- **Ferramenta/modelo:** Claude (claude.ai)
- **Prompt (C-P-T-R-F-A):**
  - C: Node 22, Express 5, TS strict, better-sqlite3. `patients.service.ts`
    faz SQL direto com `import { db }`. A trilha ORM vai trocar o banco
    por Prisma atrás da mesma interface.
  - P: dev sênior fazendo refatoração em camadas (ports & adapters).
  - T: criar o port `PatientsRepository` e o adapter
    `SqlitePatientsRepository`, e tirar todo o SQL do service.
  - R: só libs do escopo; sem tocar `public/`, testes, `gate.sh` ou
    `.dependency-cruiser.cjs`; comportamento idêntico; SQL parametrizado.
  - F: arquivos completos, comentários em português, diff mínimo.
  - A: `npm run gate` sem regressão (mesmas 2 violações, nenhuma nova)
    e smoke test 100% verde sem alteração.
- **Plano editado?** Sim. Em vez de aplicar os 7 arquivos de uma vez,
  reordenei para que cada commit deixasse o gate no mesmo estado: port →
  adapter → controllers (`await` em função síncrona é inofensivo) →
  encounters.service → patients.service + app.ts juntos (um depende do
  outro). Resultado: 6 commits, todos com o smoke verde.
- **Evidência de pronto:**
  <cole a saída do gate SEM o app.ts (os 6 testes falhando com
  "PatientsRepository não configurado") e a saída final, verde>
- **Revisão adversarial:** <fica para o fim da trilha ARQ>
- **O que EU decidi:**
  - O port devolve `Promise` desde já, porque o Prisma é assíncrono e o
    ORM exige a mesma interface. Custo: `async/await` nos controllers e
    no encounters.service.
  - O port fala camelCase; snake_case fica preso no adapter.
  - Port e adapter em arquivos separados (o LEIA-ME sugeria um só), para
    o service importar só a interface (`import type`).
  - Injeção por configurador de módulo, montado no `app.ts`, e não por
    classe com construtor. Mantém a API pública do service e o diff
    mínimo. Custo: esquecer a montagem só aparece em execução, por isso
    o `repo()` falha com mensagem clara.
  - Mantive de propósito a violação do `encounters.controller` e o
    `getEncounterById` síncrono: pertencem ao ARQ-4/5 e ao ARQ-2.
  
## Tarefa: ORM-4/5 + AUTH-1..8 · rota agente

- **Goal:** concluir a troca do adapter para Prisma e implementar identidade,
  autorização por papel e a regra de autoria da prescrição.
- **Context:** `AGENTS.md`, `INVARIANTES.md`, README, roteiro em
  `docs/code_review.md` e os testes existentes.
- **Constraints:** sem bibliotecas novas; sem tocar em `public/`,
  `database/schema.sql`, `gate.sh` ou na migration `0_init`; migration nova
  gerada pelo Prisma; erros pelo `errorHandler`; manter respostas sem o id
  interno de autoria do atendimento.
- **Done when:** `npm run gate` verde e a suíte AUTH com 7 testes verdes,
  sem SKIP. Cumprido na execução abaixo, feita pelo humano em 15/12/2026.
- **Plano editado?** Aprovado pelo humano antes das alterações; trilhas em
  ordem ARQ → ORM → AUTH.
- **Decisões:** `professional_id` é anulável para preservar atendimentos
  antigos sem autor; exclusão de usuário usa `SET NULL`; o service compara
  o autor gravado com o id autenticado; o controller/service omitem
  `professionalId` das respostas públicas. Corrigi também a sonda dos
  testes de ataque: `authPronta` era lido ao declarar os testes, antes do
  hook `before`; agora cada teste decide se pula somente ao começar.
- **Evidência de migration (saída real):** `npx prisma migrate dev --name
  create_users_and_encounter_owner` aplicou
  `20261215195537_create_users_and_encounter_owner`; o Prisma informou que
  o banco ficou sincronizado com o schema e gerou o client v6.19.3.
- **Evidência do gate (saída real reportada pelo humano):**

  ```text
  ▶ 1/4 Tipos (tsc --noEmit)
  ✔ tipos ok
  ▶ 2/4 Arquitetura (dependency-cruiser)
  ✔ no dependency violations found (47 modules, 104 dependencies cruised)
  ✔ regras de dependência respeitadas
  ▶ 3/4 Testes de API
  ✔ GET /api/health responde 200 ok
  ✔ GET /api/patients devolve lista em camelCase
  ✔ GET /api/patients/:id inexistente -> 404 no contrato de erro
  ✔ POST /api/patients válido -> 201 com id gerado
  ✔ POST /api/patients inválido -> 400 com details por campo (Zod)
  ✔ POST /api/patients com CNS duplicado -> 409 (invariante N1)
  ✔ Encounters: lista do seed e criação -> 200/201; paciente fantasma -> 404
  ✔ Medications: lista e criação aninhadas no encounter -> 200/201; encounter fantasma -> 404
  ✔ Upload: PNG pequeno -> 200 com photoUrl; sem arquivo -> 422
  ✔ Upload: mimetype proibido -> 422 mesmo com extensão .jpg
  ✔ setup: register dos dois papéis funciona (201 ou 409 se já existem)
  ✔ ATAQUE 1 — sem token: POST encounter -> 401
  ✔ ATAQUE 2 — token ADULTERADO: assinatura invalida -> 401
  ✔ ATAQUE 3 — papel errado: recepcao tenta prescrever -> 403
  ✔ ATAQUE 4 — recepcao consegue o que a matriz permite: criar paciente -> 201
  ✔ ATAQUE 5 — login com senha errada -> 401 sem revelar qual campo errou
  ✔ ATAQUE 6 — profissional B não prescreve no atendimento do profissional A -> 403
  ℹ tests 17
  ℹ pass 17
  ℹ fail 0
  ℹ skipped 0
  ✔ testes verdes
  ▶ 4/4 Segredos no repositório (gitleaks)
  INF 129 commits scanned.
  INF scanned ~3648597 bytes (3.65 MB) in 6.36s
  INF no leaks found
  ✔ nenhum segredo detectado
  GATE VERDE ✔ — pronto para PR
  ```
- **Revisão adversarial:** feita com contexto separado, usando
  `docs/code_review.md` e `INVARIANTES.md`.
- **Triagem:**
  - **Aceito como limitação deste protótipo acadêmico:** o registro público permite criar
    uma conta com papel `admin` (`src/routes/auth.routes.ts`,
    `src/validation/auth.schemas.ts` e `src/services/auth.service.ts`). Isso
    permite que qualquer pessoa obtenha privilégios administrativos. A
    atividade pede os três papéis no contrato de registro. O humano decidiu
    manter o contrato como está e registrar o risco como limitação acadêmica;
    não se deve reutilizar este cadastro público de admin em produção.
  - **Recusados:** nenhum achado foi recusado.
  - **ARQ e ORM:** nenhum defeito concreto encontrado nesta revisão.
