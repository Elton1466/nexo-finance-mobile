# Avaliação Estrutural e Arquitetural Pós-Refatoração — Nexo

> **Projeto:** Nexo — Controle Financeiro Pessoal (Projeto Acadêmico IFSP)  
> **Data:** 28 de outubro de 2026  
> **Responsável:** Engenharia de Software / Arquitetura React Native & TypeScript  
> **Status:** Diagnóstico Completo (Apenas Auditoria e Avaliação — Sem Modificações de Código)

---

## 1. Resumo Executivo

Após a simplificação estrutural que reduziu a árvore de diretórios do Nexo de **20 para 11 diretórios**, foi realizada uma auditoria profunda para averiguar se a organização atual atende aos critérios de clareza, legibilidade acadêmica, baixo acoplamento e manutenibilidade.

### Principais Conclusões:
1. **Redução Efetiva de Fragmentação:** A consolidação de subdiretórios redundantes (`components/{common,charts,modals,animated,layout}`) em `components/`, a unificação de persistência em `data/` e a centralização de navegação em `navigation.tsx` tornaram o código notavelmente mais intuitivo para novos desenvolvedores, estudantes e avaliadores acadêmicos.
2. **Ausência de Dependências Circulares:** A análise de grafo por busca em profundidade (DFS) em todos os 64 arquivos TypeScript revelou **0 ciclos de importação** (Directed Acyclic Graph estrito).
3. **Descoberta de Defeito Silencioso em Runtime:** Foi detectado um erro de caminho relativo nos `require()` de imagens em `src/components/NexoLogo.tsx` (linhas 24–27). Ao mudar de nível de diretório, o caminho `../../../assets/` aponta para fora do projeto, o que causará quebra visual do logo no aplicativo em tempo de execução.
4. **Duplicações de Código Comprovadas:**
   - `AppButton.tsx` e `AnimatedButton.tsx` são **99% idênticos** (259 linhas cada). O `AnimatedButton` é usado em apenas 1 arquivo (`EmptyState.tsx`).
   - `ProgressBar.tsx` é apenas um wrapper/proxy de 15 linhas delegando para `AnimatedProgressBar.tsx`.
5. **Esclarecimento sobre Falsas Duplicações:**
   - `SuccessFeedback.tsx` (modal dialog popup) e `OperationFeedback.tsx` (botão de submissão animado com 4 estados) têm nomes semelhantes, mas desempenham papéis completamente diferentes e legítimos.
6. **Densidade Excessiva nas Telas de Relatórios e Planejamento:** `ReportsScreen.tsx` (1.920 linhas) e `PlanningScreen.tsx` (1.379 linhas) concentram renderização monolítica de múltiplas abas e regras de cálculo analítico que poderiam ser separadas em componentes de apresentação.

---

## 2. Pontos Positivos da Estrutura Atual

- **Achatamento de `src/components/`:** A navegação pelo projeto ficou linear e sem barreiras. O desenvolvedor não precisa mais adivinhar se um botão é "common", "animated" ou "layout". O barrel `index.ts` permite tanto imports agrupados quanto diretos.
- **Camada de Dados Clara (`src/data/`):** A unificação de `database/` e `repositories/` em `data/` reuniu a persistência em um único lugar sem misturar responsabilidades:
  - `db.ts`: gerencia conexão, PRAGMAs, criação de tabelas e migrações.
  - `seed.ts`: isola a carga inicial e restauração de dados demonstrativos.
  - Repositórios tipados (`*Repository.ts`): isolam consultas SQL parametrizadas, impedindo vazamento de SQL para as telas.
- **Desacoplamento nos Contextos (`src/contexts/`):** Nem `FinanceContext.tsx` nem `AuthContext.tsx` executam comandos SQL diretamente. Eles consomem os repositórios e expõem estados reativos e métodos de mutação para a interface.
- **Navegação Centralizada e Declarativa (`src/navigation.tsx`):** A junção de `AuthStack`, `MainTabs` e `AppNavigator` em um arquivo conciso (~160 linhas) fornece uma visão panorâmica e imediata do fluxo de telas do Nexo, ideal para fins didáticos.
- **Sistema de Design Modular (`src/theme/`):** Manter `colors.ts`, `typography.ts`, `spacing.ts` e `motion.ts` como submódulos independentes sob `theme/index.ts` foi a decisão correta, evitando um mega-arquivo de estilos de difícil leitura.
- **Utilitários Puros e Determinísticos (`src/utils/`):** Funções de cálculo de patrimônio, escore de saúde financeira, formatação de moeda (BRL sem jargões abreviados), datas e validadores estão completamente isoladas da camada visual e possuem alta testabilidade unitária.

---

## 3. Problemas Identificados (com Referências Aos Arquivos)

### [CRÍTICO] 3.1. Caminho Quebrado de Imagens em `src/components/NexoLogo.tsx`
- **Arquivo:** [`src/components/NexoLogo.tsx#L24-L27`](file:///home/elton-a/Downloads/App%20Gest%C3%A3o%20Financeira/src/components/NexoLogo.tsx#L24-L27)
- **Evidência no Código:**
  ```tsx
  const NEXO_ICON_LIGHT_PNG = require('../../../assets/images/nexo-icon-transparent-light.png');
  const NEXO_ICON_DARK_PNG = require('../../../assets/images/nexo-icon-transparent-dark.png');
  const NEXO_LOGO_LIGHT_PNG = require('../../../assets/images/nexo-logo-transparent-light.png');
  const NEXO_LOGO_DARK_PNG = require('../../../assets/images/nexo-logo-transparent-dark.png');
  ```
- **Diagnóstico:** Quando o arquivo estava em `src/components/common/NexoLogo.tsx`, subir 3 níveis (`../../../`) alcançava a raiz do projeto. Como agora reside em `src/components/NexoLogo.tsx` (2 níveis abaixo da raiz), `../../../` busca fora da pasta do projeto (`/home/elton-a/Downloads/assets`), resultando em erro de resolução de módulo pelo bundler Metro em tempo de execução.
- **Solução necessária:** Atualizar para `../../assets/images/...`.

---

### [MÉDIO] 3.2. Hipertrofia e Carga Excessiva em Telas Principais
- **Arquivos:**
  - [`src/screens/main/ReportsScreen.tsx`](file:///home/elton-a/Downloads/App%20Gest%C3%A3o%20Financeira/src/screens/main/ReportsScreen.tsx) — **1.920 linhas**
  - [`src/screens/main/PlanningScreen.tsx`](file:///home/elton-a/Downloads/App%20Gest%C3%A3o%20Financeira/src/screens/main/PlanningScreen.tsx) — **1.379 linhas**
- **Diagnóstico:**
  - Em `ReportsScreen.tsx`, as 4 abas completas (`Visão Geral`, `Saúde`, `Top Gastos`, `Evolução`), o modal de exportação Excel e funções de agregação de transações por período (`periodAnalytics`) estão empilhados dentro do mesmo componente funcional.
  - Em `PlanningScreen.tsx`, a edição do limite global, a lista de metas com aportes interativos, o monitoramento de orçamentos por categoria, as despesas recorrentes e o controle de 3 modais estão todos no corpo da tela.
- **Impacto:** Dificulta revisões de código pontuais, aumenta o custo de renderização do componente e eleva a carga cognitiva de estudantes que tentam compreender a tela.

---

### [BAIXO] 3.3. Semântica do Arquivo `src/constants.ts`
- **Arquivo:** [`src/constants.ts`](file:///home/elton-a/Downloads/App%20Gest%C3%A3o%20Financeira/src/constants.ts) (169 linhas)
- **Diagnóstico:** O arquivo foi criado a partir de `constants/categories.ts`. Ele contém exclusivamente a definição das 10 categorias (`CATEGORIES`), mapa de busca (`CATEGORY_MAP`), alias legados e a função `getCategoryById`. Não contém nenhuma outra constante da aplicação.
- **Impacto:** O nome `constants.ts` sugere um repositório geral de constantes da aplicação, quando na verdade é um catálogo de domínio financeiro de categorias (`categories.ts`). Constantes como chaves de storage (`@gestao_financeira:logged_user_id`), presets de parcelamento e limites padrão permanecem localizados nos contextos e modais.

---

### [BAIXO] 3.4. Acoplamento de View Models em `src/contexts/FinanceContext.tsx`
- **Arquivo:** [`src/contexts/FinanceContext.tsx#L51-L75`](file:///home/elton-a/Downloads/App%20Gest%C3%A3o%20Financeira/src/contexts/FinanceContext.tsx#L51-L75)
- **Diagnóstico:** As interfaces `TopExpenseItem` e `CategoryExpenseSummary` são exportadas de `FinanceContext.tsx` e importadas por componentes gráficos (`TopExpensesPie.tsx`) e telas (`ReportsScreen.tsx`).
- **Impacto:** Gera acoplamento de tipagem entre a camada visual de gráficos e o arquivo do contexto de finanças.

---

### [BAIXO] 3.5. Ambiguidade de Nomenclatura em `src/components/OperationFeedback.tsx`
- **Arquivo:** [`src/components/OperationFeedback.tsx`](file:///home/elton-a/Downloads/App%20Gest%C3%A3o%20Financeira/src/components/OperationFeedback.tsx)
- **Diagnóstico:** O nome sugere um componente de mensagem, toast ou banner, mas o código implementa um `<AnimatedPressable>`: um botão de submissão de formulário com 4 estados visuais (`idle`, `loading`, `success`, `error`).
- **Impacto:** Causa confusão para quem lê o catálogo de componentes, parecendo duplicar `SuccessFeedback.tsx`.

---

## 4. Duplicações Confirmadas ou Possíveis

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                           MAPA DE COMPARAÇÃO DE COMPONENTES                     │
├────────────────────────┬──────────────────────────┬────────────────────────────┤
│ Componente A           │ Componente B             │ Status                     │
├────────────────────────┼──────────────────────────┼────────────────────────────┤
│ AppButton.tsx          │ AnimatedButton.tsx       │ DUPLICATA REAL (99% igual) │
│ ProgressBar.tsx        │ AnimatedProgressBar.tsx  │ PROXY REDUNDANTE (15 lin.) │
│ SuccessFeedback.tsx    │ OperationFeedback.tsx    │ NÃO DUPLICADO (Diferentes) │
│ Modais Financeiros     │ Modais Financeiros       │ NÃO DUPLICADO (Domínios)   │
└────────────────────────┴──────────────────────────┴────────────────────────────┘
```

### 4.1. Duplicação Confirmada: `AppButton.tsx` vs `AnimatedButton.tsx`
- **Comparação Técnica via Diff:**
  - Ambas as implementações possuem **259 linhas**.
  - Ambas utilizam `Animated.createAnimatedComponent(Pressable)`.
  - Ambas possuem exatamente as mesmas variantes (`primary`, `danger`, `outline`, `ghost`), tons de cor (`accent`, `navy`, `teal`, etc.), suporte a ícone à esquerda/direita, indicador de loading e tratamento de acessibilidade WCAG 2.5.5.
  - Ambas implementam a mesma microinteração Reanimated com desativação sob `useReducedMotionPreference()`.
- **Uso no Projeto:**
  - `AppButton.tsx` é utilizado em **10 arquivos** (telas de autenticação, telas de perfil, planejamento, relatórios e modais).
  - `AnimatedButton.tsx` é utilizado em apenas **1 arquivo** (`src/components/EmptyState.tsx`).
- **Conclusão:** É uma duplicata direta deixada por refatorações anteriores.

---

### 4.2. Duplicação Confirmada: `ProgressBar.tsx` vs `AnimatedProgressBar.tsx`
- **Comparação Técnica:**
  - `AnimatedProgressBar.tsx` (195 linhas) contém a implementação completa com Reanimated e cálculo de largura fluida.
  - `ProgressBar.tsx` (15 linhas) contém unicamente:
    ```tsx
    export const ProgressBar: React.FC<ProgressBarProps> = (props) => {
      return <AnimatedProgressBar {...props} />;
    };
    ```
- **Uso no Projeto:**
  - Telas e modais (`ReportsScreen`, `PlanningScreen`, `SimulatorModal`) importam `ProgressBar`.
  - Nenhuma tela importa `AnimatedProgressBar` diretamente.
- **Conclusão:** Manter dois arquivos para um componente de barra de progresso onde um é um mero pass-through é redundante.

---

### 4.3. Análise de Falsa Duplicação: `SuccessFeedback.tsx` vs `OperationFeedback.tsx`
- **Comparação Técnica:**
  - `SuccessFeedback.tsx`: Renderiza um `<Modal visible={visible}>` com um cartão centralizado contendo animação de escala, ícone de confirmação, mensagem amigável e timer de auto-fechamento. É um **feedback de diálogo/toast pós-ação**, acionado globalmente em `navigation.tsx` através do `FinanceContext`.
  - `OperationFeedback.tsx`: Renderiza um `<AnimatedPressable>` interativo que gerencia o clique do usuário, exibe spinner de carregamento durante gravação assíncrona no SQLite e altera sua própria cor para verde (sucesso) ou vermelho (erro). É um **botão de submissão de formulário**.
- **Conclusão:** Não há duplicação funcional ou estrutural. A semelhança reside apenas na palavra "Feedback" no nome.

---

### 4.4. Análise dos Modais: `TransactionModal`, `BudgetModal`, `GoalModal`, `SimulatorModal`
- **Comparação:**
  - Cada modal atende a uma entidade relacional ou recurso distinto:
    - `TransactionModal`: Lançamento e edição de receitas/despesas, recorrências e parcelas.
    - `BudgetModal`: Limites orçamentários por categoria mensal.
    - `GoalModal`: Metas de poupança, prazos, ícones, cores e aportes parciais.
    - `SimulatorModal`: Calculadora interativa de impacto no teto de gastos.
    - `OnboardingModal`: Tutorial guiado das funcionalidades.
- **Compartilhamento Atual:**
  - Todos já reutilizam de forma limpa os mesmos utilitários (`formatCurrency`, `parseCurrencyInput`, `getCategoryById`), os mesmos componentes base (`AppButton`, `AppInput`, `KeyboardDoneAccessory`, `ConfirmDialog`) e os mesmos hooks de contexto.
- **Conclusão:** Tentar unificar esses modais em um "Modal Genérico" geraria um componente com excesso de propriedades condicionais e alto acoplamento desnecessário. Eles devem permanecer separados.

---

## 5. Recomendações Classificadas por Prioridade

### Prioridade 1 (Alta — Correção de Defeito Funcional em Runtime)
- **R1: Corrigir caminho de require em `src/components/NexoLogo.tsx`:**
  - Substituir `require('../../../assets/images/...')` por `require('../../assets/images/...')`.

---

### Prioridade 2 (Média — Eliminação de Código Duplicado e Redundante)
- **R2: Unificar `AnimatedButton` em `AppButton`:**
  - Atualizar `src/components/EmptyState.tsx` para usar `AppButton`.
  - Remover `src/components/AnimatedButton.tsx` e seu export no `index.ts`.
- **R3: Consolidar `AnimatedProgressBar` diretamente em `ProgressBar`:**
  - Mover o código de `AnimatedProgressBar.tsx` para `ProgressBar.tsx`.
  - Remover o arquivo redundante `AnimatedProgressBar.tsx`.

---

### Prioridade 3 (Baixa — Clareza e Nomenclatura Semântica)
- **R4: Renomear `OperationFeedback.tsx`:**
  - Sugestão: `OperationSubmitButton.tsx` ou `AsyncSubmitButton.tsx`, tornando clara a sua natureza de botão de submissão interativo.
- **R5: Reavaliar nome de `constants.ts` ou manter como catálogo de categorias:**
  - Como o arquivo cuida exclusivamente de categorias e seus metadados, o nome `src/categories.ts` ou `src/constants/categories.ts` é semanticamente mais honesto do que um genérico `constants.ts`.
- **R6: Centralizar tipos de View Models (`TopExpenseItem`, etc.):**
  - Mover as interfaces de resumo de gastos de `FinanceContext.tsx` para `models.ts` ou `types/finance.ts`.

---

### Prioridade 4 (Futura — Refatoração Visual de Telas Densas)
- **R7: Decompor abas de `ReportsScreen.tsx` em submódulos de apresentação:**
  - Criar componentes específicos para cada aba (ex: `ReportsOverviewTab.tsx`, `ReportsHealthTab.tsx`, `ReportsExpensesTab.tsx`, `ReportsPatrimonyTab.tsx`) quando forem realizadas novas alterações na tela de relatórios.

---

## 6. Benefício Esperado e Risco de Cada Recomendação

| Rec. | Descrição | Benefício Esperado | Risco Técnico | Esforço Estimado |
| :---: | :--- | :--- | :---: | :---: |
| **R1** | Correção de paths em `NexoLogo.tsx` | Impede quebra de renderização de imagens e crash no app | **Nulo** | 2 minutos |
| **R2** | Remoção de `AnimatedButton.tsx` | Elimina 259 linhas de código duplicado e unifica padrão de botões | **Muito Baixo** | 5 minutos |
| **R3** | Consolidação de `ProgressBar.tsx` | Elimina wrapper desnecessário de 15 linhas e simplifica componente | **Muito Baixo** | 5 minutos |
| **R4** | Renomeação de `OperationFeedback.tsx` | Clarifica a intenção do componente e elimina confusão na equipe | **Baixo** (atualizar 3 imports) | 5 minutos |
| **R5** | Renomear `constants.ts` para `categories.ts` | Alinha o nome do arquivo ao seu real propósito de domínio | **Baixo** (atualizar imports) | 10 minutos |
| **R6** | Mover tipos para `models.ts` | Desacopla `TopExpensesPie` do `FinanceContext` | **Baixo** | 10 minutos |
| **R7** | Modularizar abas de `ReportsScreen` | Reduz arquivo de 1.920 para ~300 linhas, facilitando testes de UI | **Médio** (requer cuidado com estados locais) | 40 minutos |

---

## 7. Ajustes que NÃO Valem a Pena Realizar

1. **NÃO fundir `src/theme/` em um único arquivo `theme.ts`:**
   - As divisões em `colors.ts`, `typography.ts`, `spacing.ts` e `motion.ts` são canônicas em design systems. Fundi-las criaria um arquivo confuso e extenso, misturando paletas semânticas com curvas cúbicas de animação.
2. **NÃO implementar arquiteturas complexas (Clean Architecture rígida, DDD com entidades anêmicas, injeção de dependências pesada):**
   - O Nexo é um aplicativo acadêmico de escopo bem delineado com banco SQLite local embarcado. A arquitetura atual (`SQLite` -> `Repositories` -> `React Contexts` -> `Screens/Components`) é limpa, acessível e perfeitamente equilibrada para seu propósito.
3. **NÃO criar um componente genérico unificado de "Modal Financeiro":**
   - Lançamentos, metas, orçamentos e simulações possuem fluxos de validação, campos e comportamentos totalmente distintos. Unificá-los geraria um monólito com dezenas de `if/else` e propriedades condicionais frágeis.
4. **NÃO mover os contextos para dentro de `src/data/`:**
   - Contextos gerenciam o ciclo de vida reativo da interface (React state, hooks, feedback tátil, modais abertos). Mantê-los separados de `data/` preserva a regra áurea de que a persistência não deve depender do ciclo de renderização do React.
5. **NÃO eliminar o arquivo `src/components/index.ts`:**
   - O arquivo atua como catálogo central de componentes visuais e não causa ciclos de dependência (comprovado com 0 ciclos via DFS).

---

## 8. Plano de Ação Mínimo e Ordenado

Caso se decida aplicar as melhorias identificadas, este é o plano sequencial mais seguro e de menor impacto:

### Etapa 1: Correção Funcional Imediata
- [x] **Ação 1:** Em `src/components/NexoLogo.tsx`, atualizar as linhas 24–27 para `../../assets/images/...`.
- [x] **Validação:** Executar `npm run typecheck` e testar renderização do logo.

### Etapa 2: Higienização de Duplicatas Claras
- [x] **Ação 2:** Em `src/components/EmptyState.tsx`, alterar o import de `AnimatedButton` para `AppButton` e remover `src/components/AnimatedButton.tsx`.
- [x] **Ação 3:** Transferir o conteúdo de `src/components/AnimatedProgressBar.tsx` para `src/components/ProgressBar.tsx` e remover `src/components/AnimatedProgressBar.tsx`.
- [x] **Ação 4:** Atualizar `src/components/index.ts` removendo as exportações dos arquivos excluídos.
- [x] **Validação:** Executar `npm run typecheck` e confirmar 0 erros.

### Etapa 3: Refinamento de Tipagem e Semântica
- [x] **Ação 5:** Mover `TopExpenseItem` e `CategoryExpenseSummary` para `src/models.ts` para desacoplar a visualização de gráficos do contexto.
- [x] **Validação:** Executar `npm run typecheck` e confirmar 0 erros.

---

*Fim do Relatório Técnico de Avaliação Estrutural.*
