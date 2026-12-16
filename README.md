<div align="center">

# Programação para Internet II

### Atividades, projetos e materiais de estudo da disciplina TEC.1052

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-22-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

**Do fundamento web à arquitetura em camadas, ORM e autenticação.**

</div>

---

## Sobre o repositório

Este repositório reúne as atividades práticas, os projetos e os materiais de apoio produzidos ao longo da disciplina **Programação para Internet II (TEC.1052)**, do curso de Tecnologia em Análise e Desenvolvimento de Sistemas do Instituto Federal do Piauí (IFPI), Campus Teresina Central.

A maior parte do conteúdo gira em torno de um **projeto-fio**: o **Mini-Prontuário**, um prontuário eletrônico simplificado com vocabulário inspirado no padrão HL7 FHIR (`Patient`, `Encounter`, `MedicationRequest`). O mesmo domínio é retomado a cada tópico e evolui progressivamente — de um servidor Express em arquivo único até uma API em camadas com repositórios, ORM, autenticação por JWT e controle de permissões verificado por testes.

Cada atividade é um projeto independente, com suas próprias dependências e seu próprio README.

## Conteúdo

| Pasta | Tipo | Descrição |
| --- | --- | --- |
| [A - Prontuário e Atendimentos Médicos](A%20-%20Prontu%C3%A1rio%20e%20Atendimentos%20M%C3%A9dicos%20-%20Fundamentos%20de%20Web%20Frontend%20e%20Backencd/01-projeto-base) | Projeto | Primeira versão do Mini-Prontuário: listagem, busca e filtro de pacientes, consulta e cadastro de atendimentos. Frontend em JavaScript puro com separação entre API, estado e renderização; backend em Express com SQLite. |
| [B - Controle de Medicação na Internação](B%20-%20Controle%20de%20Medica%C3%A7%C3%A3o%20na%20Interna%C3%A7%C3%A3o) | Laboratório | Painel de medicação com CRUD reativo de prescrições (listar, criar, obter e remover), construído em etapas guiadas. |
| [C - Arquitetura em Camadas, Erros, Validação e Upload](C%20-%20Implantar%20Arquitetura%20Camadas%20%2B%20Erros%20%2B%20Valida%C3%A7%C3%A3o%20%2B%20Upload/projeto-base-topico2-camadas/projeto-base-camadas) | Projeto | Refatoração da API para as camadas Route, Controller e Service, com hierarquia de erros HTTP, tratamento centralizado, validação com Zod e upload de foto de paciente com Multer. |
| [D - Camadas no Projeto da Atividade A](D%20-%20Implantar%20Camadas%20Projeto%20Atividade%20A/04-gabarito-atividade) | Projeto | Aplicação da arquitetura em camadas sobre o projeto da Atividade A, incluindo middlewares de validação, upload e tratamento de erros. |
| [E - Ebook Separação de Responsabilidades](E%20-%20Ebook%20Separa%C3%A7%C3%A3o%20de%20Responsabilidades) | Material de apoio | Ebook sobre *Separation of Concerns*: fundamentos, relação com SRP, coesão e acoplamento, arquiteturas de referência e refatoração em frontend e backend. |
| [F - Arquitetura Hexagonal](F%20-%20Arquitetura%20Hexagonal%20-%20O%20que%20%C3%A9%2C%20pra%20que%20serve%20e%20como%20pode%20salvar%20seu%20c%C3%B3digo%20do%20caos) | Material de apoio | Artigo sobre portas e adaptadores aplicados ao Mini-Prontuário, com foco em contratos de arquitetura no desenvolvimento assistido por agentes de IA. |
| [G - Arquitetura, Autenticação e ORM](G%20-%20Projeto%20Arquitetura%20%2B%20Auth%20%2B%20ORM/base-mini-prontuario-t3) | Projeto | Versão mais completa do Mini-Prontuário: camada Repository, migração de better-sqlite3 para Prisma, autenticação com argon2 e JWT, matriz de permissões por papel e testes automatizados de API e de ataques. |
| [H - Thinking in React](H%20-%20Reposi%C3%A7%C3%A3o%20-%20Thinking%20in%20React/produtos-web) | Projeto | Implementação do exemplo *Thinking in React* da documentação oficial: tabela de produtos com busca e filtro de estoque, em React, TypeScript e CSS Modules. |
| [H - Thinking in React (Guilherme)](H%20-%20Reposi%C3%A7%C3%A3o%20-%20Thinking%20in%20React%28Guilherme%29/produtos-web) | Projeto | Implementação do mesmo exercício desenvolvida por outro integrante da equipe. |
| [I - GitHub Wrapped](I%20-%20NextJS%20-%20Pr%C3%A1tica%20de%20Recursos%20principais) | Projeto | Retrospectiva da atividade pública de usuários do GitHub em formato de histórias, com ranking, reações e compartilhamento. Pratica os principais recursos do Next.js 16, com persistência no Supabase. |

Os materiais das pastas E e F são de autoria de terceiros e foram incluídos como referência de estudo. A autoria de cada um está indicada em seu próprio README.

## Evolução do projeto-fio

```mermaid
flowchart LR
    A["A - Servidor único<br/>Express + SQLite"] --> C["C / D - Camadas<br/>Route, Controller, Service<br/>Erros, Zod, Multer"]
    C --> G["G - Arquitetura completa<br/>Repository + Prisma<br/>argon2 + JWT + permissões"]
    B["B - Laboratório<br/>CRUD de medicação"] -.-> G
```

| Etapa | Arquitetura | Persistência | Validação e erros | Segurança |
| --- | --- | --- | --- | --- |
| A | Rotas em um único `server.ts` | better-sqlite3 | Verificações manuais | — |
| C / D | Route, Controller e Service | better-sqlite3 | Zod e hierarquia de `HttpError` | — |
| G | Route, Controller, Service e Repository | Prisma (SQLite) | Zod e hierarquia de `HttpError` | argon2, JWT e matriz de permissões |

## Tecnologias utilizadas

| Tecnologia | Finalidade |
| --- | --- |
| TypeScript | Linguagem principal do backend e dos projetos React |
| Node.js | Ambiente de execução do backend |
| Express 5 | Servidor HTTP e roteamento da API REST |
| SQLite / better-sqlite3 | Banco de dados local e acesso direto via SQL |
| Prisma | ORM e migrações (Atividade G) |
| Zod | Validação de esquemas das requisições |
| Multer | Upload de arquivos |
| argon2 e jsonwebtoken | Hash de senhas e autenticação por token (Atividade G) |
| dependency-cruiser | Verificação automatizada das regras de dependência entre camadas |
| HTML, CSS e JavaScript | Interface das atividades A a G, com BEM, design tokens e Bootstrap via CDN |
| React 19 e Vite 8 | Interface e build das atividades H |
| CSS Modules | Estilos com escopo por componente |
| Next.js 16 | Framework full stack com App Router (Atividade I) |
| Supabase | Banco de dados PostgreSQL gerenciado (Atividade I) |
| Tailwind CSS 4 | Estilos utilitários (Atividade I) |
| tsx | Execução de TypeScript em desenvolvimento, com recarga automática |
| REST Client | Testes manuais das rotas por meio de arquivos `requests.http` |

## Pré-requisitos

- Node.js 22 ou superior (o better-sqlite3 depende de módulos nativos; recomenda-se manter a versão 22).
- npm.
- Git.

## Como executar

### 1. Clonar o repositório

```bash
git clone https://github.com/matheusydev/programacao-para-internet-ii.git
cd programacao-para-internet-ii
```

### 2. Acessar o projeto desejado

Como os nomes das pastas contêm espaços, utilize aspas no caminho:

```bash
cd "G - Projeto Arquitetura + Auth + ORM/base-mini-prontuario-t3"
```

### 3. Instalar as dependências e executar

Projetos de backend (A, B, C, D e G):

```bash
npm install
npm run db:reset   # cria o banco local com dados fictícios
npm run dev        # http://localhost:3000
```

A rota `http://localhost:3000/api/health` deve responder `{"status":"ok"}`.

Projetos React (H):

```bash
npm install
npm run dev        # http://localhost:5173
```

Projeto Next.js (I):

1. Na pasta do projeto, copie o arquivo de ambiente e preencha `SUPABASE_URL` e `SUPABASE_SECRET_KEY` em `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

2. Execute o conteúdo de `supabase/schema.sql` no SQL Editor do projeto no Supabase.
3. Instale as dependências e inicie o servidor:

   ```bash
   npm install
   npm run dev        # http://localhost:3000
   ```

### Scripts disponíveis

| Comando | Projetos | Finalidade |
| --- | --- | --- |
| `npm run dev` | Todos | Inicia o servidor de desenvolvimento |
| `npm run db:reset` | A, B, C, D, G | Recria o banco de dados com os dados de seed |
| `npm run check` | A, B, C, D, G | Verifica os tipos com `tsc --noEmit` |
| `npm run arch` | G | Valida as regras de arquitetura com dependency-cruiser |
| `npm run test` | G | Executa os testes de API e de ataques de autenticação |
| `npm run gate` | G | Executa tipos, arquitetura, testes e verificação de segredos em sequência |
| `npm run build` | H, I | Verifica os tipos e gera a build de produção |
| `npm run lint` | H, I | Executa a análise estática do código |

Instruções específicas, como variáveis de ambiente e roteiros de cada atividade, estão descritas no README de cada projeto.

## Estrutura do repositório

```text
programacao-para-internet-ii/
├── A - Prontuário e Atendimentos Médicos - Fundamentos de Web Frontend e Backencd/
│   └── 01-projeto-base/                 # Mini-Prontuário, versão inicial
├── B - Controle de Medicação na Internação/   # Painel de medicação (laboratório)
├── C - Implantar Arquitetura Camadas + Erros + Validação + Upload/
│   └── projeto-base-topico2-camadas/
│       └── projeto-base-camadas/        # Mini-Prontuário em camadas
├── D - Implantar Camadas Projeto Atividade A/
│   └── 04-gabarito-atividade/           # Camadas aplicadas à Atividade A
├── E - Ebook Separação de Responsabilidades/  # Ebook (PDF e Markdown)
├── F - Arquitetura Hexagonal - O que é, pra que serve e como pode salvar seu código do caos/
│                                        # Artigo (PDF, HTML e Markdown)
├── G - Projeto Arquitetura + Auth + ORM/
│   └── base-mini-prontuario-t3/         # Mini-Prontuário com Repository, Prisma e Auth
├── H - Reposição - Thinking in React/
│   └── produtos-web/                    # Tabela de produtos em React
├── H - Reposição - Thinking in React(Guilherme)/
│   └── produtos-web/                    # Tabela de produtos em React
└── I - NextJS - Prática de Recursos principais/  # GitHub Wrapped em Next.js e Supabase
```

### Organização interna dos projetos de backend

```text
projeto/
├── database/          # schema.sql e seed.sql
├── prisma/            # schema e migrações (somente G)
├── public/            # interface: HTML, CSS (tokens, base, componentes) e JS
├── scripts/           # reset e seed do banco
├── src/
│   ├── routes/        # mapeamento de rotas HTTP
│   ├── controllers/   # tradução entre HTTP e a camada de serviço
│   ├── services/      # regras de negócio
│   ├── repositories/  # acesso a dados (somente G)
│   ├── validation/    # esquemas Zod
│   ├── middlewares/   # autenticação, validação, upload e tratamento de erros
│   └── errors/        # hierarquia de erros HTTP
├── tests/             # testes automatizados (somente G)
├── uploads/           # arquivos enviados (não versionado)
└── requests.http      # casos de teste manuais da API
```

A partir da Atividade C, o frontend segue a mesma separação de responsabilidades: `api.js` é o único módulo que se comunica com a rede, `state.js` concentra o estado e as ações, `render.js` apenas desenha o estado e `app.js` orquestra o fluxo entre eventos, ações e renderização.

## Decisões técnicas

**Projeto-fio único.** Manter o mesmo domínio ao longo da disciplina permite observar o efeito de cada decisão arquitetural sobre um código conhecido, em vez de recomeçar a cada tópico.

**Escopo fechado de bibliotecas.** Cada atividade define explicitamente quais dependências são permitidas. A restrição obriga a compreender o problema que cada biblioteca resolve antes de adotá-la.

**Regra da Dependência verificável.** Na Atividade G, as fronteiras entre camadas são verificadas pelo dependency-cruiser, de modo que uma violação arquitetural falha no processo de verificação tal como um erro de tipo.

**Repositórios como portas.** A troca de better-sqlite3 por Prisma ocorre atrás da mesma interface de repositório, sem alterar serviços, controladores ou o comportamento da API.

**Autorização além do papel.** A permissão de prescrever depende do domínio, e não apenas do papel do usuário: um profissional só pode prescrever no atendimento que registrou. A regra é coberta por testes de ataque automatizados.

**Testes como contrato.** A suíte de testes da Atividade G executa a API real em porta efêmera e serve como critério de conclusão de qualquer alteração.

## Aprendizados

- Comunicação entre frontend e backend com `fetch` e API REST.
- Separação de responsabilidades no frontend sem frameworks.
- Organização de uma API em camadas e aplicação da Regra da Dependência.
- Tratamento centralizado de erros e validação de entrada com Zod.
- Upload de arquivos com Multer.
- Padrão Repository e substituição da camada de persistência por um ORM.
- Autenticação com hash de senha e JWT, e autorização baseada em papéis e em regras de domínio.
- Testes automatizados de API e de cenários de ataque.
- Decomposição de interfaces em componentes React, estado mínimo e fluxo de dados inverso.
- Trabalho colaborativo com branches e pull requests.

## Contexto acadêmico

| Informação | Descrição |
| --- | --- |
| Instituição | Instituto Federal do Piauí (IFPI), Campus Teresina Central |
| Curso | Tecnologia em Análise e Desenvolvimento de Sistemas |
| Disciplina | Programação para Internet II (TEC.1052) |
| Período | 2026.2 |
| Repositório | [matheusydev/programacao-para-internet-ii](https://github.com/matheusydev/programacao-para-internet-ii) |

## Colaboradores

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/matheusydev">
        <img src="https://github.com/matheusydev.png" width="100px" alt="Matheus Ylan"/><br>
        <sub><b>Matheus Ylan</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/Guilherme-sta">
        <img src="https://github.com/Guilherme-sta.png" width="100px" alt="Guilherme Alves"/><br>
        <sub><b>Guilherme Alves</b></sub>
      </a>
    </td>
  </tr>
</table>
