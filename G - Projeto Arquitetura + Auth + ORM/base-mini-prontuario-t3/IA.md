# IA.md

## Tarefa: ambiente do gate no Windows · Trilha: ARQ · Rota: chat
- **Ferramenta/modelo:** Claude (claude.ai)
- **Prompt:** colei a saída de erro do `npm run gate` e pedi o diagnóstico.
- **Plano editado?** não se aplica (rota chat).
- **Evidência de pronto:** o `gate.sh` foi normalizado para LF conforme
  `.gitattributes`; a configuração persistente do npm passou a usar Git Bash.
  A saída final do gate está registrada na última tarefa deste arquivo.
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
- **Evidência de pronto:** a evidência final do gate está registrada na
  última tarefa deste arquivo. A saída do gate intermediário com o
  `app.ts` sem configuração não foi preservada.
- **Revisão adversarial:** a revisão final cobriu ARQ, ORM e AUTH; não
  encontrou defeito concreto em ARQ. A triagem está na última tarefa.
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

- **Ferramenta/modelo:** Codex (GPT-6), modo agente.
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
- **O que EU decidi:** `professional_id` é anulável para preservar atendimentos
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
  ──────────────────────────────────────────────
  ▶ 1/4 Tipos (tsc --noEmit)
  ──────────────────────────────────────────────
  ✔ tipos ok
  ──────────────────────────────────────────────
  ▶ 2/4 Arquitetura (dependency-cruiser)
  ──────────────────────────────────────────────
  ✔ no dependency violations found (47 modules, 104 dependencies cruised)
  ✔ regras de dependência respeitadas
  ──────────────────────────────────────────────
  ▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
  ──────────────────────────────────────────────
  ✔ GET /api/health responde 200 ok (1187.5409ms)
  ✔ GET /api/patients devolve lista em camelCase (formato do banco não vaza) (11.864ms)
  ✔ GET /api/patients/:id inexistente -> 404 no contrato de erro (14.3202ms)
  ✔ POST /api/patients válido -> 201 com id gerado (92.0165ms)
  ✔ POST /api/patients inválido -> 400 com details por campo (Zod) (14.569ms)
  ✔ POST /api/patients com CNS duplicado -> 409 (invariante N1) (82.7862ms)
  ✔ Encounters: lista do seed e criação -> 200/201; paciente fantasma -> 404 (70.5868ms)
  ✔ Medications: lista e criação aninhadas no encounter -> 200/201; encounter fantasma -> 404 (128.8604ms)
  ✔ Upload: PNG pequeno -> 200 com photoUrl; sem arquivo -> 422 (124.8708ms)
  ✔ Upload: mimetype proibido -> 422 mesmo com extensão .jpg (filtro por conteúdo declarado) (11.9265ms)
  ✔ setup: register dos dois papéis funciona (201 ou 409 se já existem) (1192.2438ms)
  ✔ ATAQUE 1 — sem token: POST encounter -> 401 (11.1741ms)
  ✔ ATAQUE 2 — token ADULTERADO: assinatura invalida -> 401 (192.2679ms)
  ✔ ATAQUE 3 — papel errado: recepcao tenta prescrever -> 403 (invariante N2) (130.9297ms)
  ✔ ATAQUE 4 — recepcao consegue o que a matriz permite: criar paciente -> 201 (359.782ms)
  ✔ ATAQUE 5 — login com senha errada -> 401 SEM revelar qual campo errou (106.4087ms)
  ✔ ATAQUE 6 — regra de domínio: profissional B não prescreve no atendimento do profissional A (791.0705ms)
  ℹ tests 17
  ℹ suites 0
  ℹ pass 17
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 17736.602
  ✔ testes verdes
  ──────────────────────────────────────────────
  ▶ 4/4 Segredos no repositório (gitleaks)
  ──────────────────────────────────────────────
  8:08PM INF 129 commits scanned.
  8:08PM INF scanned ~3648597 bytes (3.65 MB) in 6.36s
  8:08PM INF no leaks found
  ✔ nenhum segredo detectado
  GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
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

## Autoavaliação da atividade

- **Decisão mais difícil:** manter o cadastro público aceitando o papel
  `admin` para cumprir o contrato de registro pedido no protótipo, embora a
  revisão tenha apontado que isso permite a qualquer pessoa obter privilégios
  administrativos. Registrei explicitamente essa limitação no README. Em um
  sistema real, eu não permitiria auto cadastro como `admin`; criaria essa
  conta por um processo controlado e testaria essa regra.
- **Achado recusado:** não recusei nenhum achado. A revisão encontrou um risco
  concreto e eu o aceitei como limitação acadêmica documentada, em vez de
  afirmar que estava resolvido. Não houve outro achado concreto para recusar.
- **O que faria diferente:** definiria desde o início a política de criação
  do papel `admin` e separaria o cadastro público dos papéis operacionais.
  Também manteria no `requests.http` somente variáveis de exemplo, nunca
  tokens ou senhas reais.
- **Evidência manual adicional:** o caso A7 foi incluído no `requests.http`.
  Ele requer `JWT_EXPIRES_IN=5s` no `.env` local, novo login, espera de seis
  segundos e uma chamada protegida com o token expirado. O humano executou o
  caso em 16/12/2026: a API respondeu `401 Unauthorized` com
  `{"error":{"message":"Autenticação necessária.","statusCode":401,"details":null}}`.
  O token usado não foi registrado aqui.
