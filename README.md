<div align="center">

<img src="./assets/images/nexo-logo-full.png" alt="Nexo Logo" width="240" />

# Nexo Finance Mobile

**Offline-first personal finance mobile app built with React Native, Expo, TypeScript, and local SQLite featuring custom SVG analytics and WCAG 2.2 AA accessibility.**

[🇺🇸 English](#-english) · [🇧🇷 Português](#-português)

[![Live Demo](https://img.shields.io/badge/Live_Web_Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://nexo-finance-mobile.vercel.app/)
[![CI](https://img.shields.io/github/actions/workflow/status/Elton1466/nexo-finance-mobile/ci.yml?style=flat-square&label=CI)](https://github.com/Elton1466/nexo-finance-mobile/actions)
[![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?style=flat-square&logo=expo&logoColor=white)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-Offline--First-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://docs.expo.dev/versions/latest/sdk/sqlite/)
[![Accessibility](https://img.shields.io/badge/Accessibility-WCAG_2.2_AA-10B981?style=flat-square)](https://www.w3.org/TR/WCAG22/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

</div>

---

## 🇺🇸 English

### Problem & Solution

- **Problem:** Instant payments (Pix), contactless cards, and recurring micro-subscriptions create "spending invisibility," making it easy for users to exceed monthly budgets before realizing where money went—while many finance apps require cloud accounts and share sensitive financial habits externally.
- **Solution:** **Nexo** is an offline-first mobile application built with React Native, Expo, and local SQLite (`expo-sqlite`). All transactions, category budgets, and savings goals persist strictly on-device, paired with transparent SVG visualizations and WCAG 2.2 AA accessible design.

### Key Features

- **100% Offline-First Local SQLite Engine:** Transactional persistence (`transactions`, `category_budgets`, `financial_goals`, `users`) with real-time connectivity detection (`OfflineBanner` via NetInfo).
- **1-Tap Demo Mode:** Populates a realistic seeded dataset (`src/data/seed.ts`, configurable via `.env.example`) for instant evaluation without registration friction.
- **Financial Analytics & Custom SVG Charts:** Net balance calculation, monthly cash flow, patrimony growth tracking (`PatrimonyChart`), weekly comparison, and Top-3 expense breakdown (`TopExpensesPie`).
- **Budgets & Savings Goals:** Category spending caps with visual progress bars and direct balance-linked goal contributions.
- **Excel (`.xlsx`) Export:** One-click spreadsheet export from the Transactions screen (respecting active filters) with styled headers, BRL currency formatting, and automatic income/expense/balance totals.
- **WCAG 2.2 AA Accessibility & Theme Support:** Semantic roles, minimum 44–48px touch targets, reduced-motion awareness, and Light/Dark theme persistence.

### System Architecture

```mermaid
flowchart TB
    Screens[Auth, Dashboard, Transactions, Planning, Reports & Settings Screens] --> Contexts[AuthContext · FinanceContext · ThemeContext]
    Contexts --> Analytics[Pure TypeScript Analytics & Formatters]
    Contexts --> DB[Local SQLite Engine - expo-sqlite]
    Contexts --> Prefs[AsyncStorage Session & Theme Prefs]
    NetInfo[NetInfo Connectivity Listener] --> Banner[OfflineBanner Non-Blocking Alert]
```

### Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Mobile Runtime** | Expo SDK 58, React Native 0.88, React 19 |
| **Language** | TypeScript (strict mode) |
| **Navigation & UI** | React Navigation v7 (Native Stack + Bottom Tabs), `react-native-svg`, `react-native-reanimated`, `@expo/vector-icons` |
| **Persistence & Connectivity** | `expo-sqlite`, `@react-native-async-storage/async-storage`, `@react-native-community/netinfo` |
| **Testing & CI** | TypeScript `tsc --noEmit`, Node native test runner (`node:test`), GitHub Actions CI, Vercel |

### Project Structure

```text
nexo-finance-mobile/
├── .github/workflows/ci.yml      # Strict TypeScript typecheck & unit test suite
├── assets/images/                # Nexo brand icons and splash artwork
├── src/
│   ├── components/               # Reusable UI components, modals, SVG charts & OfflineBanner
│   ├── contexts/                 # AuthContext, FinanceContext, ThemeContext
│   ├── data/                     # SQLite schema/queries (database.ts) & demo seeder (seed.ts)
│   ├── screens/{auth,main,settings}/
│   ├── types/
│   ├── utils/                    # Pure analytics & BRL formatting/validation helpers
│   ├── constants.ts
│   ├── models.ts
│   ├── navigation.tsx
│   └── theme.ts
├── tests/
│   ├── analytics.test.ts         # Balance, patrimony growth & Top-3 category tests
│   └── formatters.test.ts        # BRL currency, phone masking & field validation tests
├── .env.example
├── App.tsx
├── app.json
├── metro.config.js
├── package.json
├── tsconfig.json
├── tsconfig.test.json
├── vercel.json
├── LICENSE
└── README.md
```

### Getting Started

#### Prerequisites
- Node.js `20+` (CI uses Node `24`)
- Expo Go app (Android/iOS) or local Android/iOS emulator

#### 1. Clone & Install
```bash
git clone https://github.com/Elton1466/nexo-finance-mobile.git
cd nexo-finance-mobile
cp .env.example .env
npm ci
```

#### 2. Run Development Server & Web Build
```bash
npm start
# Platform targets:
# npm run android
# npm run ios
# npm run web

# Static production build for Vercel (outputs dist/ with COOP/COEP headers via vercel.json)
npm run build:web
```

#### 3. Typecheck & Run Unit Tests
```bash
npm run typecheck
npm test
```

### Academic Context & Contributors

Developed for the **Mobile Application Development** (*Desenvolvimento para Dispositivos Móveis*) and **Human-Computer Interaction (HCI / IHC)** courses in the B.Sc. in Information Systems program at **IFSP — Campus São Paulo**, in collaboration with:

- **Elton Lima Araujo** — [GitHub (@Elton1466)](https://github.com/Elton1466) · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/)
- **João Gustavo dos Santos** — [GitHub (@joaogust)](https://github.com/joaogust) · [LinkedIn](https://www.linkedin.com/in/joao-gustavo-dos-santos/)
- **Andrey Gustavo Segantin dos Santos** — [GitHub (@AndreyGustavo267)](https://github.com/AndreyGustavo267) · [LinkedIn](https://www.linkedin.com/in/andrey-gustavo-s-dos-santos-6691a333a/)

### AI Assistance Note

AI coding tools were used as a development assistant during refactoring, documentation, test scaffolding, and CI/CD setup. All architectural decisions, code reviews, and validations were conducted and verified by the author.

### License & Contact

Licensed under the [MIT License](LICENSE).  
**Author:** Elton Lima Araujo · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/) · [Email](mailto:eltonlimaaraujo@outlook.com) · [Portfolio](https://portfolio-elton-araujo.vercel.app/)

---

## 🇧🇷 Português

### Problema & Solução

- **Problema:** Com pagamentos instantâneos (Pix), cartões por aproximação (NFC) e microtransações recorrentes, surge a "invisibilidade dos gastos" — dificultando o controle do orçamento mensal antes que o saldo seja comprometido.
- **Solução:** O **Nexo** é um aplicativo mobile nativo *offline-first* desenvolvido em React Native, Expo e TypeScript com banco relacional local SQLite (`expo-sqlite`), garantindo privacidade total no dispositivo, transparência matemática nos gráficos SVG e conformidade com diretrizes WCAG 2.2 AA.

### Principais Funcionalidades

- **Persistência 100% Local (*Offline-First*):** Banco SQLite no dispositivo (`transactions`, `category_budgets`, `financial_goals`, `users`) com monitoramento de conectividade (`OfflineBanner`).
- **Conta Demonstração em 1 Toque:** Popula dados realistas (`src/data/seed.ts`, configurável via `.env.example`) para exploração imediata do aplicativo.
- **Relatórios e Gráficos Vetoriais SVG:** Cálculo de saldo real, fluxo mensal, variação patrimonial (`PatrimonyChart`), comparativo semanal e ranking Top 3 despesas (`TopExpensesPie`).
- **Planejamento de Orçamentos e Metas:** Limites por categoria com barras de progresso e aportes em metas vinculados ao saldo.
- **Exportação em Excel (`.xlsx`):** Botão direto na tela de Lançamentos para exportar os registros filtrados em planilha Excel formatada com cabeçalhos, valores monetários em BRL e resumo automático de receitas, despesas e saldo líquido.
- **Acessibilidade WCAG 2.2 AA & Tema Claro/Escuro:** Alvos de toque adequados (44–48 px), papéis semânticos de acessibilidade e alternância de tema persistida localmente.

### Como Executar Localmente

```bash
git clone https://github.com/Elton1466/nexo-finance-mobile.git
cd nexo-finance-mobile
cp .env.example .env
npm ci

# Iniciar servidor Expo (mobile ou web)
npm start
npm run web

# Gerar build estático Web para deploy na Vercel (dist/ + vercel.json)
npm run build:web

# Validar tipagem TypeScript e executar testes unitários
npm run typecheck
npm test
```

### Contexto Acadêmico & Equipe

Projeto desenvolvido para as disciplinas **Desenvolvimento para Dispositivos Móveis** e **Interação Humano-Computador (IHC)** do curso de Bacharelado em Sistemas de Informação no **IFSP — Campus São Paulo**, em conjunto com:

- **Elton Lima Araujo** — [GitHub (@Elton1466)](https://github.com/Elton1466) · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/)
- **João Gustavo dos Santos** — [GitHub (@joaogust)](https://github.com/joaogust) · [LinkedIn](https://www.linkedin.com/in/joao-gustavo-dos-santos/)
- **Andrey Gustavo Segantin dos Santos** — [GitHub (@AndreyGustavo267)](https://github.com/AndreyGustavo267) · [LinkedIn](https://www.linkedin.com/in/andrey-gustavo-s-dos-santos-6691a333a/)

### Nota sobre Uso de IA

Ferramentas de IA foram utilizadas como apoio no processo de refatoração, documentação, criação de testes e configuração de CI/CD. Todas as decisões arquiteturais, revisões de código e validações foram conduzidas e verificadas pelo autor.

### Licença & Contato

Distribuído sob a licença [MIT](LICENSE).  
**Autor:** Elton Lima Araujo · [LinkedIn](https://www.linkedin.com/in/elton-lima-araujo/) · [E-mail](mailto:eltonlimaaraujo@outlook.com) · [Portfólio](https://portfolio-elton-araujo.vercel.app/)

---

<div align="center">

[↑ Back to Top / Voltar ao topo](#nexo-finance-mobile)

</div>
