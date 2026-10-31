# Arquitetura do Nexo — Gestão Financeira Pessoal

> **Projeto Acadêmico:** Nexo — Gestão Financeira Pessoal  
> **Disciplina:** Desenvolvimento para Dispositivos Móveis (SPODEDM) — IFSP  
> **Docente:** Profº João Temochko  
> **Stack:** React Native (Expo SDK 54+), TypeScript, SQLite (`expo-sqlite`), `@react-native-community/netinfo`

---

## 1. Visão Geral da Arquitetura

O **Nexo** adota uma arquitetura orientada a componentes idiomática ao ecossistema React Native, combinando **Contextos Globais de Estado**, persistência declarativa com **`<SQLiteProvider>`** e **Resiliência Offline-First** conforme preconizado pela ementa pedagógica da disciplina.

```mermaid
graph TD
    subgraph UI ["Camada de Interface & Visualização"]
        App["App.tsx (SQLiteProvider + BannerOffline)"]
        Screens["Telas Principais (src/screens/*)"]
        Components["Componentes Reutilizáveis (src/components/*)"]
    end

    subgraph State ["Estado Reativo & Conectividade"]
        AuthCtx["AuthContext (Perfil e Sessão)"]
        FinCtx["FinanceContext (Transações, Metas e Orçamentos)"]
        ThemeCtx["ThemeContext (Modo Claro/Escuro Dinâmico)"]
        NetHook["useOnline Hook (Monitoramento NetInfo em Tempo Real)"]
    end

    subgraph Domain ["Domínio & Cálculos Puros"]
        Models["Modelos Tipados (src/models/index.ts)"]
        Utils["Utilitários (patrimony, healthScore, currency, date)"]
    end

    subgraph Data ["Persistência Local (SQLite)"]
        DB["db.ts (Schema DDL & Migrações onInit)"]
        Repos["Repositórios Parametrizados (transaction, goal, user)"]
        Seed["seed.ts (Gerador Paramétrico de Dados Demo)"]
    end

    App --> UI
    Screens --> Components
    Screens --> State
    State --> Domain
    State --> Data
    Repos --> DB
```

---

## 2. Responsabilidades por Camada

### 2.1. Modelos de Domínio (`src/models/index.ts`)
- Define as interfaces TypeScript estritas das entidades centrais: `Transaction`, `FinancialGoal`, `CategoryBudget`, `UserProfile`, `CategoryExpenseSummary`, `TopExpenseItem`.
- Livre de efeitos colaterais, persistência ou dependências visuais.

### 2.2. Telas e Componentes (`src/screens/` e `src/components/`)
- As telas gerenciam diretamente seu estado de apresentação local (filtros, pesquisa, cursores de calendário e modais) sem necessidade de camadas artificiais de redirecionamento.
- **Listas Virtualizadas:** Extrato de transações renderizado via `FlatList` com `initialNumToRender`, `maxToRenderPerBatch` e `windowSize`, prevenindo sobrecarga de memória e travamento no scroll.
- **Acessibilidade (WCAG 2.2 AA):** Alvos de toque com área mínima de 48dp (`hitSlop={8}` ou `minHeight: 48`), roles semânticas (`accessibilityRole="button"`) e suporte a contraste temático.

### 2.3. Estado Global e Conectividade (`src/contexts/` e `src/utils/useOnline.ts`)
- **`AuthContext.tsx`:** Ciclo de autenticação, persistência do usuário logado e governança de dados pessoais.
- **`FinanceContext.tsx`:** Sincronização reativa de dados financeiros e orçamentos, cálculo de métricas patrimoniais e orquestração dos repositórios.
- **`ThemeContext.tsx`:** Controle dinâmico entre tema claro, escuro e sincronizado com o sistema operacional via `useColorScheme()`.
- **`useOnline.ts` & `BannerOffline.tsx` (Aula 8):** Implementação da conectividade não persistente. O hook monitora o estado da rede via NetInfo e o banner avisa discretamente o usuário sobre a operação em modo offline sem bloquear a interface.

### 2.4. Camada de Dados e Persistência (`src/data/`)
- **`<SQLiteProvider>` Oficial:** Integrado na raiz da aplicação (`App.tsx`) com callback assíncrono `onInit={onInitDatabase}`, executando o schema DDL e migrações seguras de forma declarativa.
- **Prepared Statements:** Todas as consultas e mutações SQL utilizam Prepared Statements com marcadores `?`, erradicando riscos de SQL Injection.
- **`seed.ts` Paramétrico:** Carga inicial compacta e determinística de dados demonstrativos (~200 linhas) para demonstrações acadêmicas e testes offline imediatos.

---

## 3. Estrutura de Diretórios Consolidada

```text
src/
├── components/          # Componentes visuais essenciais e acessíveis
│   ├── AppButton.tsx                 # Botão padrão com variantes e suporte a loading
│   ├── AppCard.tsx                   # Card de superfície com bordas e sombras temáticas
│   ├── AppInput.tsx                  # Input de texto acessível com ícones e rótulos
│   ├── BannerOffline.tsx             # Banner discreto de desconexão (Aula 8)
│   ├── CategoryBadge.tsx             # Badge colorida por categoria financeira
│   ├── ConfirmDialog.tsx             # Diálogo acessível de confirmação de ações destrutivas
│   ├── CustomBottomTab.tsx           # Barra de navegação inferior com botão central (+)
│   ├── EmptyState.tsx                # Estado vazio ilustrado para listas e filtros
│   ├── GlobalHeader.tsx              # Cabeçalho unificado com avatar e ações
│   ├── GoalModal.tsx                 # Modal de criação, edição e aportes em metas
│   ├── BudgetModal.tsx               # Modal de limite mensal por categoria
│   ├── TransactionModal.tsx          # Modal principal de criação/edição de receitas e despesas
│   ├── PatrimonyChart.tsx            # Visualização da curva patrimonial
│   ├── TopExpensesPie.tsx            # Gráfico de pizza com maiores categorias de despesa
│   └── WeeklyComparisonCard.tsx      # Card de comparação de despesas semanais
├── contexts/            # Contextos globais reativos
│   ├── AuthContext.tsx               # Autenticação e perfil
│   ├── FinanceContext.tsx            # Finanças, metas e orçamentos
│   └── ThemeContext.tsx              # Gestão de tema claro/escuro
├── data/                # Persistência relacional em SQLite
│   ├── db.ts                         # Schema DDL, índices e migrações SQLite
│   ├── transactionRepository.ts      # CRUD de transações e orçamentos
│   ├── goalRepository.ts             # CRUD de metas de poupança
│   ├── userRepository.ts             # CRUD de usuários e segurança
│   └── seed.ts                       # Gerador dinâmico de dados demo
├── models/              # Interfaces TypeScript puras
│   └── index.ts                      # Tipos de domínio
├── screens/             # Telas organizadas por fluxo de navegação
│   ├── auth/                         # LoginScreen, RegisterScreen, ForgotPasswordScreen
│   ├── main/                         # DashboardScreen, TransactionsScreen, PlanningScreen, ReportsScreen
│   │   └── reports/                  # Abas analíticas (Overview, Health, Expenses)
│   └── settings/                     # SettingsScreen, ProfileEditScreen
├── theme/               # Design system e tokens visuais
│   ├── colors.ts                     # Paletas de cores clara e escura
│   ├── spacing.ts                    # Escala de espaçamentos e raios de borda
│   ├── typography.ts                 # Escala tipográfica padronizada
│   └── motion.ts                     # Constantes de animação
├── types/               # Declarações globais de navegação e assets
├── utils/               # Funções de cálculo e regras puras
│   ├── currency.ts                   # Formatação monetária (BRL) e conversão de centavos
│   ├── date.ts                       # Manipulação e formatação de datas (DD/MM/AAAA)
│   ├── healthScore.ts                # Algoritmo diagnóstico de saúde financeira
│   ├── patrimony.ts                  # Projeção e consolidação patrimonial
│   ├── useOnline.ts                  # Hook de monitoramento de rede em tempo real
│   └── validators.ts                 # Validação de e-mail, telefone e CPF
├── constants.ts         # Catálogo canônico de categorias e limites padrão
└── navigation.tsx       # Navegação declarativa unificada (Stack + Tabs)
```

---

## 4. Alinhamento Pedagógico com a Ementa da Disciplina

| Tópico da Disciplina (SPODEDM) | Implementação no Nexo |
| :--- | :--- |
| **Persistência Relacional em SQLite** | `<SQLiteProvider databaseName="gestao_financeira.db" onInit={onInitDatabase}>` com Prepared Statements (`?`) e integridade referencial (`FOREIGN KEY ... ON DELETE CASCADE`). |
| **Virtualização e Desempenho de Listas** | Uso de `FlatList` com `keyExtractor`, `renderItem`, `initialNumToRender` e `ListEmptyComponent` em vez de iterações procedurais em `ScrollView`. |
| **Conectividade Não Persistente (Aula 8)** | Hook reativo `useOnline()` consumindo `@react-native-community/netinfo` e `BannerOffline` exibido dinamicamente sem bloquear o usuário. |
| **Tokens de Design & Modo Escuro Nativo** | Paleta semântica com suporte a alternância dinâmica (`light` / `dark` / `system`), com `"userInterfaceStyle": "automatic"` no `app.json`. |
| **Acessibilidade e Usabilidade Mobile** | Alvos de toque conformes (>= 48dp), labels acessíveis, `hitSlop`, e teclado tratado via `KeyboardAvoidingView` e `KeyboardDoneAccessory`. |
