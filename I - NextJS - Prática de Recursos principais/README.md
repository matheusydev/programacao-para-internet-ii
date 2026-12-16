# GitHub Wrapped

Aplicação em Next.js 16 para criar retrospectivas da atividade pública de usuários do GitHub. O desenvolvimento segue as etapas de aprendizagem descritas em [PLANO.md](PLANO.md).

## Rotas e arquivos principais

| URL | Arquivo | Recurso demonstrado |
| --- | --- | --- |
| `/` | `app/(site)/page.tsx` | Página inicial |
| `/ranking` | `app/(site)/ranking/page.tsx` | Rota estática |
| `/[usuario]` | `app/(site)/[usuario]/page.tsx` | Capa com dados persistidos |
| `/[usuario]/[tela]` | `app/(site)/[usuario]/(stories)/[tela]/page.tsx` | Cinco histórias com métricas do Wrapped salvo |
| Layout de `/[usuario]/[tela]` | `app/(site)/[usuario]/(stories)/layout.tsx` | Player compartilhado e barra de progresso persistente |
| Carregamento das histórias | `app/(site)/[usuario]/(stories)/[tela]/loading.tsx` | Skeleton exibido durante a carga da tela |
| Erro na capa | `app/(site)/[usuario]/error.tsx` | Falha ou limite da API do GitHub, com ação “Tentar de novo” |
| Erro nas histórias | `app/(site)/[usuario]/(stories)/[tela]/error.tsx` | Limite de erro com ação “Tentar de novo” |
| Rotas inexistentes | `app/(site)/[usuario]/not-found.tsx` e `app/(site)/[usuario]/(stories)/[tela]/page.tsx` | Página própria e `notFound()` para tela inválida |
| Streaming no Ranking | `app/(site)/ranking/page.tsx`, `sections.tsx` | Dois limites `<Suspense>` independentes para as seções do ranking |
| GitHub e métricas | `lib/github.ts`, `lib/metrics.ts` | Perfil, repositórios, linguagens, estrelas e ritmo recente |
| Acesso ao Supabase | `lib/supabase.ts`, `lib/wrapped.ts` | Cliente server-side, persistência, ranking, visualizações e reações |
| Cache | `lib/github.ts`, `lib/wrapped.ts` | GitHub por usuário com duração de horas; Wrapped por usuário/ano com duração de horas; Ranking por cinco minutos |
| Server Actions | `lib/actions.ts`, `app/(site)/home-form.tsx`, `app/(site)/[usuario]/(stories)/[tela]/reaction-form.tsx` | Geração validada, reações com `useActionState`, atualização e invalidação de cache |
| API Routes | `app/api/wrapped/[usuario]/route.ts`, `app/api/wrapped/[usuario]/view/route.ts` | GET do Wrapped salvo e POST de visualização |
| `/[usuario]/compartilhar` | `app/(site)/[usuario]/compartilhar/page.tsx` | Página completa de compartilhamento |
| `/[usuario]/compartilhar` (navegação interna) | `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx` | Modal com o resumo, em rota interceptada no slot `@modal` |

Os grupos `(site)` e `(stories)` e o slot `@modal` organizam o código sem acrescentar segmentos à URL. Abrir `/octocat/compartilhar` diretamente mostra a página completa; chegar a esse endereço por um `<Link>` na capa ou no resumo abre a versão modal.

O layout das histórias fica no grupo `(stories)`, acima do segmento dinâmico `[tela]`, então a barra permanece montada quando a tela muda. Cada aba registra uma visualização por usuário, marcada no `sessionStorage` só depois de a API confirmar o registro.

O player avança a cada seis segundos. Clicar no terço esquerdo da tela volta, e no resto avança; as teclas ←/→ e os segmentos da barra também trocam de tela. O botão “Pausar” ou a tecla espaço param o avanço, que também para enquanto a aba está escondida, e a barra retoma de onde parou. O tempo e a ordem das telas ficam em `lib/stories.ts`.

O app usa um tema escuro único, definido em `app/globals.css`, que não depende do modo claro ou escuro do sistema. Cada tela tem a própria cor: o player grava o índice em `data-story`, e o CSS troca `--story-bg` e `--story-fg`. Como a área da tela não remonta, a cor muda com uma transição de 400 ms, desligada com `prefers-reduced-motion`.

As páginas e layouts são Server Components por padrão. `story-progress.tsx` precisa ser Client Component para usar eventos, temporizadores e `useRouter`; `error.tsx` também precisa ser Client Component para chamar `retry()`.

O GitHub devolve as datas dos eventos em UTC e não informa o fuso da pessoa, então `lib/metrics.ts` converte dia e hora para o horário de Brasília (`America/Sao_Paulo`) com `Intl.DateTimeFormat`. A API de eventos só cobre os últimos 30 dias, com no máximo 300 eventos, e a tela Ritmo avisa isso. Wrappeds gerados antes dessa mudança continuam abrindo, com “fuso UTC” e sem gráfico, até serem atualizados.

Forks não contam nas linguagens nem no repositório destaque, porque são código de outras pessoas. O total de estrelas soma todos os repositórios.

As consultas ao GitHub usam `cacheLife("hours")` e a tag `github-{usuario}`. Wrappeds usam `wrapped-{usuario}`; o Ranking usa `wrapped-ranking` com `cacheLife("minutes")`. As Server Actions invalidam essas tags ao salvar dados.

## Requisito → arquivo(s)

| # | Recurso do Next.js | Arquivo(s) |
| --- | --- | --- |
| 1 | Sistema de Roteamento | `app/(site)/page.tsx`, `ranking/page.tsx`, `[usuario]/page.tsx`, `[usuario]/(stories)/[tela]/page.tsx`, `[usuario]/@modal/(.)compartilhar/page.tsx`; `[usuario]/@modal/page.tsx` e `[usuario]/@modal/[...catchAll]/page.tsx` (limpam o slot ao sair do modal) |
| 2 | Sistema de Layouts | `app/layout.tsx` (fonte Geist com `next/font` e tema), `(site)/layout.tsx`, `[usuario]/(stories)/layout.tsx` |
| 3 | Sistema de Navegação | `Link` nas páginas; `useRouter` em `[usuario]/(stories)/story-progress.tsx` (clique na tela, setas do teclado e avanço automático) e em `[usuario]/modal-shell.tsx` (`router.back()`) |
| 4 | Loading e Streaming | `[usuario]/(stories)/[tela]/loading.tsx`, `(site)/page.tsx`, `ranking/page.tsx` |
| 5 | Tratamento de Erros | `[usuario]/page.tsx` (confere o usuário no GitHub), `[usuario]/not-found.tsx`, `[usuario]/error.tsx`, `[usuario]/(stories)/[tela]/error.tsx`, `[usuario]/(stories)/[tela]/page.tsx` |
| 6 | Server Components | Páginas e layouts em `app/(site)`; Client Components só onde há interação: `story-progress.tsx` (temporizador, teclado e `useRouter`), `home-form.tsx`, `refresh-button.tsx` e `reaction-form.tsx` (`useActionState`), `error.tsx` (`retry()`), `modal-shell.tsx` (foco, Esc e `router.back()`) e `share-actions.tsx` (área de transferência e `navigator.share`) |
| 7 | Busca de Dados | `lib/github.ts`, `lib/metrics.ts`, `lib/supabase.ts`, `lib/wrapped.ts` |
| 8 | Sistema de Cache | `'use cache'`, `cacheLife` e `cacheTag` em `lib/github.ts` e `lib/wrapped.ts` |
| 9 | Server Actions | `lib/actions.ts`, `(site)/home-form.tsx`, `[usuario]/refresh-button.tsx`, `[usuario]/(stories)/[tela]/reaction-form.tsx` |
| 10 | API Routes | `app/api/wrapped/[usuario]/route.ts`, `app/api/wrapped/[usuario]/view/route.ts` |

## Configurar e executar localmente

No PowerShell, copie o arquivo de ambiente de exemplo:

```powershell
Copy-Item .env.example .env.local
npm install
npm run dev
```

Antes de iniciar o app:

1. Após copiar o exemplo, informe `SUPABASE_URL` e `SUPABASE_SECRET_KEY` em `.env.local`. O token `GITHUB_TOKEN` é opcional e aumenta o limite de chamadas à API.
2. Execute [`supabase/schema.sql`](supabase/schema.sql) no SQL Editor do projeto Supabase.
3. Rode `npm run dev` e abra [http://localhost:3000](http://localhost:3000).

O token do GitHub e a chave secreta do Supabase são lidos apenas em módulos server-side. Nunca use o prefixo `NEXT_PUBLIC_` nessas variáveis.
