# Plano — GitHub Wrapped

## Objetivo

Construir um app de retrospectiva da atividade pública de um usuário do GitHub com Next.js 16 (App Router), TypeScript e Supabase. As métricas são calculadas no servidor, salvas por usuário e ano e exibidas em uma experiência de cinco telas com navegação em formato de stories.

## Etapas de implementação

As 10 etapas estão concluídas e passaram pela revisão final registrada no fim deste arquivo. A etapa 15 registra o redesign da interface e a revisão do fluxo de entrada.

1. **Roteamento (concluída):** iniciar o app Next.js 16 e organizar as rotas `/`, `/ranking`, `/[usuario]` e `/[usuario]/[tela]` sob um route group; adicionar a rota de compartilhamento completa e a intercepting route para abrir o compartilhamento em modal.
2. **Layouts (concluída):** criar o layout raiz com metadata e `next/font`; estruturar o layout do player para manter a barra de progresso entre telas.
3. **Navegação (concluída):** ligar telas e páginas com `Link`; usar `useRouter` no player para avanço automático, clique na tela e setas.
4. **Loading e streaming (concluída):** adicionar `loading.tsx` às telas da retrospectiva e dois limites `Suspense` independentes no Ranking.
5. **Erros e estados vazios (concluída):** criar `not-found.tsx` e usar `notFound()` para usuário inexistente; adicionar `error.tsx` com ação “Tentar de novo” para falhas da API.
6. **Server Components (concluída):** manter páginas e consultas como Server Components; restringir Client Components a player, formulários, compartilhamento, modal e telas de erro.
7. **Busca e persistência (concluída):** implementar em `lib/` as chamadas à API REST do GitHub, cálculo das métricas e acesso server-side ao Supabase; nunca expor os segredos ao navegador.
8. **Cache (concluída):** aplicar `'use cache'`, `cacheLife` e `cacheTag` às consultas do GitHub e do Ranking, documentando a duração escolhida.
9. **Server Actions (concluída):** criar `gerarWrapped` para validar, buscar, persistir e redirecionar; criar `atualizarWrapped` e `reagir`, com `useActionState` e estado pendente; chamar `updateTag` após salvar ou alterar dados.
10. **API Routes (concluída):** criar `GET /api/wrapped/[usuario]` para devolver o Wrapped salvo ou 404 e `POST /api/wrapped/[usuario]/view` para registrar uma visualização.

## Funcionalidades e sequência de entrega

- Home com formulário de geração, contador, mural dos mais recentes e destaques dos mais vistos.
- Capa do Wrapped com avatar, nome, ano e início da retrospectiva.
- Cinco telas: números do ano, linguagens, repositório destaque, ritmo recente e resumo compartilhável.
- Player com progresso, avanço automático, clique, setas e pausa; reações persistidas e botão para atualizar os dados.
- Ranking por visualizações e reações.
- Script `supabase/schema.sql`, README com configuração e mapa dos 10 requisitos, e preparação para publicação na Vercel.

## Decisões iniciais

- Usar Supabase/Postgres conforme o modelo do enunciado; acesso somente pelo servidor com `SUPABASE_SECRET_KEY`.
- Obter o ano atual no momento da geração; a Activity API representa apenas os últimos 30 dias e essa limitação é informada na tela Ritmo.
- Guardar métricas em JSON por usuário e ano e reações em uma tabela separada.
- Manter tokens em `.env.local` e nas variáveis de ambiente do deploy; fornecer `.env.example` sem valores secretos.
- Evitar alterações nas outras atividades existentes na raiz do repositório.

## Aprendizados por etapa

| Etapa | Aprendizado |
| --- | --- |
| 1. Roteamento | O App Router converte pastas e arquivos em URLs. Route groups organizam páginas sem aparecer na URL; segmentos entre colchetes recebem parâmetros; `@modal` cria um slot paralelo e `(.)` intercepta o link de compartilhamento durante a navegação. |
| 2. Layouts | O layout raiz compartilha fontes e metadata; um layout dentro de `[tela]` é recriado a cada troca de tela, porque o Next usa o valor do segmento dinâmico como key. Por isso, o layout do player fica no grupo `(stories)`, que é o mesmo em todas as telas, e a barra não remonta. |
| 3. Navegação | `Link` permite que o App Router navegue entre telas; `useRouter` atende interações sem link visível, como o temporizador, o clique na tela e as setas do teclado. O temporizador fica em um Client Component dentro do layout persistente. |
| 4. Loading e streaming | `loading.tsx` mostra um esqueleto enquanto a capa ou a tela carrega e cria o limite de `Suspense` de que a leitura de `params` precisa. Os dois limites `Suspense` no Ranking separam consultas independentes e deixam cada lista aparecer assim que seus dados chegam. |
| 5. Erros e estados vazios | `notFound()` mostra a página própria para usuário que não existe no GitHub ou tela inválida; quem existe mas não tem Wrapped vê na capa o botão para gerar. `error.tsx` é Client Component porque o botão chama `retry()` para buscar os dados de novo. No formulário, os erros do GitHub viram mensagem, sem criar registro. |
| 6. Server Components | Páginas e layouts ficam no servidor por padrão. Só recebem `use client` os oito arquivos que usam estado, eventos ou APIs do navegador: player, formulários, botões de compartilhar, modal e telas de erro. |
| 7. Busca e persistência | `lib/github.ts` consulta perfil, todos os repositórios públicos e até 300 eventos recentes; `lib/metrics.ts` calcula os destaques, sem forks e no horário de Brasília. `lib/supabase.ts` cria um cliente privilegiado somente no servidor e `lib/wrapped.ts` lê e grava os dados. |
| 8. Cache | As consultas ao GitHub e ao Wrapped têm validade de horas, cada uma com a sua tag por usuário; o Ranking tem validade de minutos, e as falhas do GitHub, de segundos. `updateTag` é chamado nas Server Actions após as gravações, para a pessoa ver o dado novo na hora. |
| 9. Server Actions | `gerarWrapped` valida o usuário, consulta GitHub, salva e redireciona. `reagir` valida e persiste uma das três reações; `useActionState` apresenta mensagens e estado pendente. Atualizar também invalida o cache GitHub antes de consultar novamente. |
| 10. API Routes | Route Handlers recebem `params` assíncronos no Next.js 16. O GET devolve os dados persistidos e as reações; o POST soma uma visualização via RPC SQL e invalida o Wrapped e o Ranking com `revalidateTag`, porque `updateTag` só funciona em Server Actions. |

## Correções da revisão final

| Etapa | Problema | O que aprendi |
| --- | --- | --- |
| 2. Build com Cache Components | O `npm run build` falhava porque a capa, a página de compartilhar e o layout do player liam `params` fora de um `<Suspense>`. | Com Cache Components, `params` só existe na requisição, então quem o lê precisa ficar dentro de um `<Suspense>` ou abaixo de um `loading.tsx`. O `loading.tsx` não cobre o layout do próprio segmento, por isso o limite do player fica em `[usuario]`. |
| 2b. Script do banco | Num projeto novo do Supabase, a API não encontrava a tabela `wrapped` porque o `schema.sql` não dava GRANT ao `service_role`; além disso, rodar o script duas vezes dava erro. | Criar a tabela não basta: o papel usado pela chave secreta precisa de permissão explícita para acessá-la pela Data API. Com `if not exists` e `drop policy if exists`, o script pode ser executado de novo sem falhar. |
| 3. Wrapped mais recente | As páginas buscavam o Wrapped pelo ano do relógio: em 1º de janeiro os links de 2026 dariam "não encontrado", e o `new Date()` gerava um aviso na pré-renderização. | O ano faz parte do dado salvo, então a busca ordena por `year` e a tela mostra o ano do registro. O `new Date()` fica só nas Server Actions que geram o Wrapped, porque elas rodam na requisição e não são pré-renderizadas. |
| 4. Player persistente e visualizações | O layout do player ficava dentro de `[tela]` e remontava a cada tela: a barra era recriada e cada pessoa contava 5 visualizações. O Ranking ainda mostrava a contagem antiga uma vez. | Um layout só persiste se estiver acima do segmento que muda; no grupo `(stories)`, ele lê a tela com `useSelectedLayoutSegment()`. A visualização é marcada no `sessionStorage`, e `revalidateTag` com `{ expire: 0 }` descarta o cache na hora em Route Handlers. |
| 5. Erros do GitHub e nova tentativa | Ao gerar o Wrapped de um usuário inexistente, em produção, a página caía com "This page couldn't load". O erro saía do `use cache` sem classe nem status, mas com um `digest`, e o `catch` o relançava como se fosse o `redirect()`. | Falhas esperadas voltam do `use cache` como valor (`GithubResult`), e o `redirect()` fica fora do `try/catch`. Agora aparece "Esse usuário do GitHub não foi encontrado.". No `error.tsx`, `retry()` busca os dados de novo, e `reset()` só renderiza outra vez. |
| 6. Capa confere o usuário no GitHub | A capa dava "não encontrado" para qualquer usuário sem Wrapped salvo, mesmo que existisse no GitHub, e não havia `error.tsx` para falhas da API. | Cada caso tem o seu caminho: 404 do GitHub chama `notFound()`, limite ou falha da API lança um erro que sobe até o `error.tsx`, e usuário existente sem Wrapped recebe o botão para gerar. Com streaming, a página de não encontrado responde com status 200. |
| 7. Modal de compartilhar | O modal era só um texto de exemplo, "Fechar" era um `<Link>` que não limpava o slot, e "Abrir página completa" era interceptado de novo. | Um slot paralelo mantém o último estado na navegação por clique: `router.back()` desfaz a interceptação, e `@modal/page.tsx` e `[...catchAll]` devolvem `null` para limpar o slot. Um `<a>` comum faz a navegação completa, que não é interceptada. |
| 8. Clique, pausa e visualização confirmada | O clique só funcionava nos segmentos da barra e não havia pausa. A marca de visualização era gravada antes da resposta da API, então quem abria uma tela sem Wrapped deixava de ser contado depois. | Um Client Component pode envolver Server Components recebidos como `children`, que continuam renderizados no servidor. Guardar o tempo decorrido em um `useRef` permite retomar a barra de onde parou, e um efeito só deve registrar sucesso depois da confirmação. |
| 9. Ritmo em Brasília e forks | Dia e horário eram calculados em UTC, 3 horas adiantados para quem está no Brasil, e um fork podia aparecer como linguagem ou repositório destaque. | `Intl.DateTimeFormat` com `timeZone` converte o fuso sem biblioteca. Campos novos em dados já gravados precisam ser opcionais, para os registros antigos continuarem abrindo. Altura em porcentagem só funciona se o elemento pai tiver altura definida. |
| 10. Tema escuro e cor por tela | Com o sistema em modo escuro, o texto ficava claro sobre cards brancos fixos. O `font-family: Arial` do `globals.css` escondia a fonte Geist, e as telas não pareciam stories. | Cor de texto e de fundo precisam vir do mesmo tema. Variáveis CSS trocadas por um atributo `data-*` mudam a cor da tela inteira, e a transição só funciona porque o elemento não remonta. |
| 11. Deploy na Vercel | O "á" no caminho da pasta derrubava o Turbopack no build da Vercel, e os espaços invalidavam o nome da função ("must not contain any space"). | O caminho da pasta entra no build e no nome das funções, então precisa evitar acentos e espaços. A solução foi renomear a pasta para `I-NextJS-Pratica-de-Recursos-principais`. |
| 13. Nova tela inicial | A Home só tinha o formulário e uma lista dos mais vistos, e não mostrava que outras pessoas já usavam o app. | Cada bloco com dados fica no próprio `<Suspense>`, então um não espera o outro. Com a mesma tag `wrapped-ranking`, gerar um Wrapped atualiza contador, mural e destaques de uma vez. O ano vem do banco, porque `new Date()` não pode ser usado em uma página pré-renderizada. |
| 14. Stories em tela cheia | O cabeçalho do site e a navegação no rodapé ocupavam espaço no quadro. | O layout persistente mantém a barra e a trilha sonora entre telas, com controles sobre o conteúdo, gestos no celular e links laterais no desktop. |
| 15. Redesign e fluxo direto | A busca e os links passavam pela capa. As mudanças de tema e o espaço limitado do player exigiam cuidado com contraste, nomes longos e números grandes. | Centralizar a primeira rota em `getFirstStoryHref` permite abrir os stories após salvar e manter a capa para atualização e compartilhamento. A Home usa seções claras e escuras, cards responsivos e estilos compartilhados. No player, separar controles da área rolável e dimensionar o texto pelo quadro mantém as cinco telas legíveis. A revisão também separou hora de pico e período mais ativo, que podem divergir. |
