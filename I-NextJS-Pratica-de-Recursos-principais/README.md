# GitHub Wrapped

**App publicado:** https://github-wrapped-jet.vercel.app/

Aplicação em Next.js 16 para criar retrospectivas da atividade pública de usuários do GitHub. O desenvolvimento segue as etapas de aprendizagem descritas em [PLANO.md](PLANO.md).

## Rotas e arquivos principais

| URL | Arquivo | Recurso demonstrado |
| --- | --- | --- |
| `/` | `app/(site)/page.tsx`, `app/(site)/home-sections.tsx` | Página inicial com formulário, contador, mural de avatares e destaques |
| `/ranking` | `app/(site)/ranking/page.tsx` | Rota estática |
| `/[usuario]` | `app/(site)/[usuario]/page.tsx` | Capa com dados persistidos |
| `/[usuario]/[tela]` | `app/(site)/[usuario]/(stories)/[tela]/page.tsx` | Cinco histórias com métricas do Wrapped salvo |
| Slot do modal em `/[usuario]` | `app/(site)/[usuario]/layout.tsx` | Layout que recebe o slot paralelo `@modal` |
| Layout de `/[usuario]/[tela]` | `app/(site)/[usuario]/(stories)/layout.tsx` | Player compartilhado e barra de progresso persistente |
| Carregamento da capa | `app/(site)/[usuario]/loading.tsx` | Skeleton e limite de Suspense para tudo abaixo de `[usuario]` |
| Carregamento das histórias | `app/(site)/[usuario]/(stories)/[tela]/loading.tsx` | Skeleton exibido durante a carga da tela |
| Erro na capa | `app/(site)/[usuario]/error.tsx` | Falha ou limite da API do GitHub, com ação “Tentar de novo” |
| Erro nas histórias | `app/(site)/[usuario]/(stories)/[tela]/error.tsx` | Limite de erro com ação “Tentar de novo” |
| Rotas inexistentes | `app/(site)/[usuario]/not-found.tsx` e `app/(site)/[usuario]/(stories)/[tela]/page.tsx` | Página própria e `notFound()` para tela inválida |
| Streaming na Home | `app/(site)/page.tsx`, `app/(site)/home-sections.tsx` | Contador, mural e destaques, cada um no próprio `<Suspense>` com esqueleto |
| Streaming no Ranking | `app/(site)/ranking/page.tsx`, `app/(site)/ranking/sections.tsx` | Dois limites `<Suspense>` independentes para as seções do ranking |
| GitHub e métricas | `lib/github.ts`, `lib/metrics.ts` | Perfil, repositórios, linguagens, estrelas e ritmo recente |
| Acesso ao Supabase | `lib/supabase.ts`, `lib/wrapped.ts` | Cliente server-side, persistência, ranking, visualizações e reações |
| Cache | `lib/github.ts`, `lib/wrapped.ts` | GitHub e Wrapped, por usuário, com `cacheLife("hours")`; Ranking, contador e mural com `cacheLife("minutes")` |
| Server Actions | `lib/actions.ts`, `app/(site)/home-form.tsx`, `app/(site)/[usuario]/refresh-button.tsx`, `app/(site)/[usuario]/(stories)/[tela]/reaction-form.tsx` | Geração validada, atualização, reações com `useActionState` e invalidação de cache |
| API Routes | `app/api/wrapped/[usuario]/route.ts`, `app/api/wrapped/[usuario]/view/route.ts` | GET do Wrapped salvo e POST de visualização |
| `/[usuario]/compartilhar` | `app/(site)/[usuario]/compartilhar/page.tsx` | Página completa de compartilhamento |
| `/[usuario]/compartilhar` (navegação interna) | `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx` | Modal com o resumo, em rota interceptada no slot `@modal` |

Os grupos `(site)` e `(stories)` e o slot `@modal` organizam o código sem acrescentar segmentos à URL. Abrir `/octocat/compartilhar` diretamente mostra a página completa; chegar a esse endereço por um `<Link>` na capa ou no resumo abre a versão modal.

## Fluxo direto para a retrospectiva

O formulário valida o usuário, consulta o GitHub e salva as métricas no Supabase. Após a gravação e a invalidação do cache, a ação abre `/[usuario]/numeros`. A demonstração, os avatares, os cards em destaque e as duas listas do ranking usam a mesma função `getFirstStoryHref` de `lib/stories.ts`. Ela segue a ordem dos stories. A capa `/[usuario]` continua acessível ao fechar a retrospectiva, atualizar os dados ou abrir um link compartilhado.

## Identidade visual e responsividade

A Home alterna o fundo creme do cabeçalho, da busca e dos destaques com o fundo escuro do mural e do rodapé. A identidade neubrutalista combina tipografia de peso alto, bordas pretas, sombras sólidas deslocadas e blocos de cor. As variáveis de cor e os estilos compartilhados ficam em `app/globals.css`. A ilustração SVG usa o ano do registro mais recente. A grade da janela é decorativa.

O contador mostra o total salvo e o mural exibe até 20 perfis recentes. A animação pausa com o ponteiro ou o foco e fica estática com movimento reduzido. Sem registros, o contador fica em zero, o mural fica oculto e a Home convida a gerar a primeira retrospectiva.

Os destaques exibem até seis Wrappeds reais, ordenados por visualizações. Cada card inteiro é um link com avatar, usuário, estrelas, visualizações e linguagem principal. A grade passa de uma coluna no celular para duas a partir de 640 px e três a partir de 1120 px. A busca e a ilustração ficam lado a lado a partir de 1024 px. O Ranking separa os cinco mais vistos dos mais reagidos.

## Os cinco stories

| Tela | Conteúdo |
| --- | --- |
| Números | Blocos com repositórios públicos, estrelas recebidas e seguidores sobre fundo azul. |
| Linguagens | A principal aparece em lilás sobre verde-limão. As barras comparam a quantidade de repositórios de cada linguagem com a primeira. |
| Destaque | Nome, estrelas, linguagem, descrição e link do repositório sobre fundo laranja. |
| Ritmo | Gráfico semanal sobre fundo escuro, dia mais ativo, hora de pico e período mais ativo. A hora e o período são calculados separadamente. |
| Resumo | Card compartilhável sobre fundo rosa, reações, compartilhamento e opção de rever os stories. |

O cabeçalho mantém os controles visíveis e o rodapé indica a posição. O conteúdo rola internamente quando necessário. O Resumo, o modal e a página de compartilhamento reutilizam o mesmo card.

O layout das histórias fica no grupo `(stories)`, acima do segmento dinâmico `[tela]`, então a barra permanece montada quando a tela muda. Cada aba registra uma visualização por usuário, marcada no `sessionStorage` só depois de a API confirmar o registro.

A retrospectiva ocupa a tela inteira no celular e aparece em um quadro 9:16 no desktop. A barra e a música continuam montadas entre as cinco telas. O avanço ocorre a cada seis segundos. Toque no terço esquerdo para voltar ou no restante para avançar. Também é possível usar os segmentos da barra, as setas do teclado e os botões laterais no desktop. Role o conteúdo para ler o Resumo. Para voltar à capa, use ×, Esc ou arraste para baixo no topo da tela no celular.

Use espaço ou o botão de pausa para interromper o avanço e a música. Segurar a tela pausa até soltar. A pausa também é automática quando a aba fica oculta. O som começa ligado, com entrada gradual. M ou o botão de som alterna a preferência salva em `wrapped:som`. Se o navegador bloquear a reprodução, toque no player para ativar o som.

A cor de cada tela muda pelo atributo `data-story` do player. A preferência `prefers-reduced-motion` desativa as transições e a animação de entrada.

## Dados e cache

O GitHub devolve as datas dos eventos em UTC e não informa o fuso da pessoa, então `lib/metrics.ts` converte dia e hora para o horário de Brasília (`America/Sao_Paulo`) com `Intl.DateTimeFormat`. A API de eventos só cobre os últimos 30 dias, com no máximo 300 eventos, e a tela Ritmo avisa isso. Wrappeds gerados antes dessa mudança continuam abrindo, com “fuso UTC” e sem gráfico, até serem atualizados.

Forks não contam nas linguagens nem no repositório destaque, porque são código de outras pessoas. O total de estrelas soma todos os repositórios.

As consultas ao GitHub usam `cacheLife("hours")` e a tag `github-{usuario}`. Wrappeds usam `wrapped-{usuario}`; o Ranking, o contador e o mural da Home usam `wrapped-ranking` com `cacheLife("minutes")`. Falhas do GitHub ficam no cache só por `cacheLife("seconds")`. As Server Actions invalidam essas tags ao salvar dados, e o POST de visualização invalida o Wrapped e o Ranking.

## Estrutura de pastas

```text
app/
├── layout.tsx, globals.css
├── (site)/
│   ├── layout.tsx, page.tsx, home-form.tsx, home-sections.tsx, hero-art.tsx, ui-icon.tsx
│   ├── ranking/
│   │   └── page.tsx, sections.tsx
│   └── [usuario]/
│       ├── layout.tsx, page.tsx, loading.tsx, error.tsx, not-found.tsx
│       ├── refresh-button.tsx, share-actions.tsx, summary-card.tsx, modal-shell.tsx
│       ├── compartilhar/
│       │   └── page.tsx
│       ├── @modal/
│       │   ├── default.tsx, page.tsx
│       │   ├── [...catchAll]/
│       │   │   └── page.tsx
│       │   └── (.)compartilhar/
│       │       └── page.tsx
│       └── (stories)/
│           ├── layout.tsx, story-progress.tsx, use-soundtrack.ts
│           └── [tela]/
│               └── page.tsx, loading.tsx, error.tsx, reaction-form.tsx, rhythm-chart.tsx
└── api/
    └── wrapped/
        └── [usuario]/
            ├── route.ts
            └── view/
                └── route.ts
lib/
└── action-types.ts, actions.ts, github.ts, metrics.ts, stories.ts, supabase.ts, types.ts, validation.ts, wrapped.ts
supabase/
└── schema.sql
```

## Requisito → arquivo(s)

Na tabela, os caminhos que não começam com `app/` ou `lib/` partem de `app/(site)/`.

| # | Recurso do Next.js | Arquivo(s) |
| --- | --- | --- |
| 1 | Sistema de Roteamento | `app/(site)/page.tsx`, `ranking/page.tsx`, `[usuario]/page.tsx`, `[usuario]/(stories)/[tela]/page.tsx`, `[usuario]/@modal/(.)compartilhar/page.tsx`; `[usuario]/@modal/page.tsx` e `[usuario]/@modal/[...catchAll]/page.tsx` (limpam o slot ao sair do modal) |
| 2 | Sistema de Layouts | `app/layout.tsx` (fonte Geist com `next/font` e tema), `app/(site)/layout.tsx`, `[usuario]/layout.tsx` (slot `@modal`), `[usuario]/(stories)/layout.tsx` (player) |
| 3 | Sistema de Navegação | `Link` nas páginas; `useRouter` em `[usuario]/(stories)/story-progress.tsx` (clique na tela, setas do teclado e avanço automático) e em `[usuario]/modal-shell.tsx` (`router.back()`) |
| 4 | Loading e Streaming | `loading.tsx` em `[usuario]/loading.tsx` e `[usuario]/(stories)/[tela]/loading.tsx`; `<Suspense>` em `app/(site)/page.tsx` (três seções independentes: contador, mural e destaques; a ilustração com o ano tem um limite à parte), `ranking/page.tsx`, `[usuario]/compartilhar/page.tsx` e `[usuario]/@modal/(.)compartilhar/page.tsx` |
| 5 | Tratamento de Erros | `[usuario]/page.tsx` (confere o usuário no GitHub), `[usuario]/not-found.tsx`, `[usuario]/error.tsx`, `[usuario]/(stories)/[tela]/error.tsx`, `[usuario]/(stories)/[tela]/page.tsx` |
| 6 | Server Components | Todas as páginas e layouts; os únicos Client Components estão na lista abaixo da tabela |
| 7 | Busca de Dados | `lib/github.ts`, `lib/metrics.ts`, `lib/supabase.ts`, `lib/wrapped.ts` |
| 8 | Sistema de Cache | `'use cache'`, `cacheLife` e `cacheTag` em `lib/github.ts` e `lib/wrapped.ts` (`getWrapped`, `getMostViewed`, `getMostReacted` e, para a Home, `countWrappeds` e `getRecentWrappeds`) |
| 9 | Server Actions | `lib/actions.ts`, `app/(site)/home-form.tsx`, `[usuario]/refresh-button.tsx`, `[usuario]/(stories)/[tela]/reaction-form.tsx` |
| 10 | API Routes | `app/api/wrapped/[usuario]/route.ts`, `app/api/wrapped/[usuario]/view/route.ts` |

Arquivos com `'use client'` e o motivo de cada um:

| Arquivo | Por que roda no navegador |
| --- | --- |
| `app/(site)/home-form.tsx` | `useActionState`: mensagem de erro e botão "Gerando…" |
| `app/(site)/[usuario]/refresh-button.tsx` | `useActionState`: botão "Atualizando…" |
| `app/(site)/[usuario]/share-actions.tsx` | Área de transferência e `navigator.share` |
| `app/(site)/[usuario]/modal-shell.tsx` | `router.back()`, tecla Esc e foco |
| `app/(site)/[usuario]/error.tsx` | Todo `error.tsx` é Client Component; o botão chama `retry()` |
| `app/(site)/[usuario]/(stories)/story-progress.tsx` | Temporizador, gestos, teclado, `useRouter` e áudio pelo hook `useSoundtrack` |
| `app/(site)/[usuario]/(stories)/[tela]/reaction-form.tsx` | `useActionState`: envio e mensagem da reação |
| `app/(site)/[usuario]/(stories)/[tela]/error.tsx` | Todo `error.tsx` é Client Component; o botão chama `retry()` |

## Como rodar localmente

1. Copie o arquivo de ambiente de exemplo e preencha os valores (tabela abaixo). No PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

2. Rode o [`supabase/schema.sql`](supabase/schema.sql) no SQL Editor do projeto no Supabase. Ele pode ser executado mais de uma vez e já inclui os GRANTs exigidos pelos projetos novos do Supabase.
3. Instale as dependências e inicie o app:

   ```powershell
   npm install
   npm run dev
   ```

4. Abra [http://localhost:3000](http://localhost:3000).

### Variáveis de ambiente

| Variável | Obrigatória | Valor |
| --- | --- | --- |
| `SUPABASE_URL` | Sim | URL do projeto, só até `.supabase.co`, sem `/rest/v1` |
| `SUPABASE_SECRET_KEY` | Sim | A chave secret do projeto (`sb_secret_...`) |
| `GITHUB_TOKEN` | Não | Token do GitHub; aumenta o limite da API de 60 para 5.000 requisições por hora |

As três são lidas só no servidor. Nunca use o prefixo `NEXT_PUBLIC_` nelas, porque isso as enviaria ao navegador.

## Deploy na Vercel

1. Importe o repositório na Vercel.
2. Em **Root Directory**, escolha `I-NextJS-Pratica-de-Recursos-principais`.
3. Cadastre as três variáveis de ambiente da tabela acima antes do primeiro deploy.

O build precisa das variáveis do Supabase e do banco já criado com o `supabase/schema.sql`: a Home e o Ranking são pré-renderizados com dados do banco. Sem isso, o build falha.

## Créditos

Trilha sonora original composta e sintetizada para o projeto, sem direitos de terceiros. Disponível em WebM/Opus e MP3.
