# GitHub Wrapped

Aplicação em Next.js 16 para criar retrospectivas da atividade pública de usuários do GitHub. O desenvolvimento segue as etapas de aprendizagem descritas em [PLANO.md](../PLANO.md).

## Rotas desta etapa

| URL | Arquivo | Recurso demonstrado |
| --- | --- | --- |
| `/` | `app/(site)/page.tsx` | Página inicial |
| `/ranking` | `app/(site)/ranking/page.tsx` | Rota estática |
| `/[usuario]` | `app/(site)/[usuario]/page.tsx` | Capa com segmento dinâmico |
| `/[usuario]/[tela]` | `app/(site)/[usuario]/[tela]/page.tsx` | Tela dinâmica da retrospectiva |
| Layout de `/[usuario]/[tela]` | `app/(site)/[usuario]/[tela]/layout.tsx` | Player compartilhado e barra de progresso persistente |
| Carregamento das histórias | `app/(site)/[usuario]/[tela]/loading.tsx` | Skeleton exibido durante a carga da tela |
| Erro nas histórias | `app/(site)/[usuario]/[tela]/error.tsx` | Limite de erro com ação “Tentar de novo” |
| Rotas inexistentes | `app/(site)/[usuario]/not-found.tsx` e `app/(site)/[usuario]/[tela]/page.tsx` | Página própria e `notFound()` para tela inválida |
| Streaming no Ranking | `app/(site)/ranking/page.tsx`, `sections.tsx` | Dois limites `<Suspense>` independentes para as seções do ranking |
| `/[usuario]/compartilhar` | `app/(site)/[usuario]/compartilhar/page.tsx` | Página completa de compartilhamento |
| `/[usuario]/compartilhar` (navegação interna) | `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx` | Rota interceptada no slot `@modal` |

O grupo `(site)` e o slot `@modal` organizam o código sem acrescentar segmentos à URL. Abrir `/octocat/compartilhar` diretamente mostra a página completa; chegar a esse endereço por um `<Link>` na capa abre a versão modal.

O layout das histórias é compartilhado entre os cinco segmentos dinâmicos, então a barra permanece montada quando a tela muda.

O player avança a cada seis segundos. A barra é clicável e as teclas ←/→ voltam ou avançam uma tela; o tempo pode ser ajustado em `app/(site)/[usuario]/[tela]/story-progress.tsx`.

As páginas e layouts são Server Components por padrão. `story-progress.tsx` precisa ser Client Component para usar eventos, temporizadores e `useRouter`; `error.tsx` também precisa ser Client Component para chamar `reset()`.

## Executar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Nesta primeira etapa, as páginas dinâmicas são esqueletos visuais; integração com GitHub e persistência serão feitas nas próximas etapas.
