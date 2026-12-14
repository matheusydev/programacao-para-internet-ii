# GitHub Wrapped

Aplicação em Next.js 16 para criar retrospectivas da atividade pública de usuários do GitHub. O desenvolvimento segue as etapas de aprendizagem descritas em [PLANO.md](../PLANO.md).

## Rotas desta etapa

| URL | Arquivo | Recurso demonstrado |
| --- | --- | --- |
| `/` | `app/(site)/page.tsx` | Página inicial |
| `/ranking` | `app/(site)/ranking/page.tsx` | Rota estática |
| `/[usuario]` | `app/(site)/[usuario]/page.tsx` | Capa com dados persistidos |
| `/[usuario]/[tela]` | `app/(site)/[usuario]/[tela]/page.tsx` | Cinco histórias com métricas do Wrapped salvo |
| Layout de `/[usuario]/[tela]` | `app/(site)/[usuario]/[tela]/layout.tsx` | Player compartilhado e barra de progresso persistente |
| Carregamento das histórias | `app/(site)/[usuario]/[tela]/loading.tsx` | Skeleton exibido durante a carga da tela |
| Erro nas histórias | `app/(site)/[usuario]/[tela]/error.tsx` | Limite de erro com ação “Tentar de novo” |
| Rotas inexistentes | `app/(site)/[usuario]/not-found.tsx` e `app/(site)/[usuario]/[tela]/page.tsx` | Página própria e `notFound()` para tela inválida |
| Streaming no Ranking | `app/(site)/ranking/page.tsx`, `sections.tsx` | Dois limites `<Suspense>` independentes para as seções do ranking |
| GitHub e métricas | `lib/github.ts`, `lib/metrics.ts` | Perfil, repositórios, linguagens, estrelas e ritmo recente |
| Acesso ao Supabase | `lib/supabase.ts`, `lib/wrapped.ts` | Cliente server-side, persistência, ranking, visualizações e reações |
| Cache | `lib/github.ts`, `lib/wrapped.ts` | GitHub por usuário com duração de horas; Wrapped por usuário/ano com duração de horas; Ranking por cinco minutos |
| Server Actions | `lib/actions.ts`, `app/(site)/home-form.tsx`, `app/(site)/[usuario]/[tela]/reaction-form.tsx` | Geração validada, reações com `useActionState`, atualização e invalidação de cache |
| `/[usuario]/compartilhar` | `app/(site)/[usuario]/compartilhar/page.tsx` | Página completa de compartilhamento |
| `/[usuario]/compartilhar` (navegação interna) | `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx` | Rota interceptada no slot `@modal` |

O grupo `(site)` e o slot `@modal` organizam o código sem acrescentar segmentos à URL. Abrir `/octocat/compartilhar` diretamente mostra a página completa; chegar a esse endereço por um `<Link>` na capa abre a versão modal.

O layout das histórias é compartilhado entre os cinco segmentos dinâmicos, então a barra permanece montada quando a tela muda.

O player avança a cada seis segundos. A barra é clicável e as teclas ←/→ voltam ou avançam uma tela; o tempo pode ser ajustado em `app/(site)/[usuario]/[tela]/story-progress.tsx`.

As páginas e layouts são Server Components por padrão. `story-progress.tsx` precisa ser Client Component para usar eventos, temporizadores e `useRouter`; `error.tsx` também precisa ser Client Component para chamar `reset()`.

As consultas ao GitHub usam `cacheLife("hours")` e a tag `github-{usuario}`. Wrappeds usam `wrapped-{usuario}`; o Ranking usa `wrapped-ranking` com `cacheLife("minutes")`. As Server Actions invalidam essas tags ao salvar dados.

## Configurar e executar localmente

```bash
npm install
npm run dev
```

Antes de iniciar o app:

1. Copie `.env.example` para `.env.local` e informe `SUPABASE_URL` e `SUPABASE_SECRET_KEY`. O token `GITHUB_TOKEN` é opcional e aumenta o limite de chamadas à API.
2. Execute [`supabase/schema.sql`](supabase/schema.sql) no SQL Editor do projeto Supabase.
3. Rode `npm run dev` e abra [http://localhost:3000](http://localhost:3000).

O token do GitHub e a chave secreta do Supabase são lidos apenas em módulos server-side. Nunca use o prefixo `NEXT_PUBLIC_` nessas variáveis.
