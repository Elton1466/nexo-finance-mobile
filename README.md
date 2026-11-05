<p align="center">
  <img src="./assets/images/nexo-logo-full.png" alt="Logotipo Oficial Nexo" width="280" />
</p>

<h1 align="center">Nexo — Controle Financeiro Pessoal</h1>

<p align="center">
  <strong>Aplicativo mobile nativo para organização financeira pessoal, combate à invisibilidade de gastos e acompanhamento de metas e orçamentos.</strong>
</p>

<p align="center">
  Projeto acadêmico desenvolvido no <strong>Instituto Federal de Educação, Ciência e Tecnologia de São Paulo (IFSP — Campus São Paulo)</strong>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88.0-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React Native 0.88.0" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 6.0" />
  <img src="https://img.shields.io/badge/SQLite-Local%20Storage-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/Architecture-Offline--First-10B981?style=flat-square" alt="Offline First" />
  <img src="https://img.shields.io/badge/Accessibility-WCAG%202.2%20AA-0284C7?style=flat-square" alt="WCAG 2.2 AA" />
</p>

---

## 1. Visão Geral e Propósito

O **Nexo** é um aplicativo mobile nativo desenvolvido para auxiliar pessoas a compreenderem, organizarem e planejarem sua vida financeira com autonomia, simplicidade e privacidade integral.

O projeto originou-se da investigação acadêmica em **Interação Humano-Computador (IHC)** e **Desenvolvimento em Dispositivos Móveis (SPODEDM)** sobre o fenômeno da **"invisibilidade dos gastos"**: com a proliferação de pagamentos instantâneos (Pix), cartões por aproximação (NFC), assinaturas recorrentes e microtransações cotidianas, pequenos desembolsos diários passam despercebidos, comprometendo o orçamento mensal antes que o usuário consiga reagir.

### Pilares de Solução

- **Visibilidade Imediata:** Centralização em tempo real de receitas, despesas, saldos consolidados e tetos de categorias.
- **Funcionamento Offline-First:** Persistência relacional local robusta em SQLite (`expo-sqlite`). Os dados do usuário pertencem estritamente ao seu dispositivo, dispensando dependência de conexões de internet ativas ou tráfego indevido de dados em nuvem.
- **Controle sem Julgamento:** Linguagem empática, neutra e instrutiva, transformando limites atingidos em diagnósticos acionáveis.
- **Transparência Matemática:** Fórmulas claras, saldo calculado a partir dos lançamentos efetivos e sem distorção artificial de dados nos gráficos.
- **Acessibilidade Universal e Green UX:** Conformidade estrita com as diretrizes WCAG 2.2 AA, alvos de toque adequados (mínimo de 44–48 px), suporte à preferência de movimento reduzido do sistema operacional e uso eficiente de recursos através de gráficos vetoriais nativos em SVG.

---

## 2. Funcionalidades do Aplicativo

Todas as funcionalidades listadas abaixo foram implementadas em código TypeScript nativo e encontram-se plenamente operacionais.

### 2.1 Autenticação e Gestão de Conta
- **Acesso com E-mail e Senha:** Validação em tempo real de formatos de e-mail e requisitos de tamanho de senha, com feedback inline.
- **Atalho para Conta de Demonstração:** Acesso em 1 toque na tela de Login para explorar a aplicação com dataset populado.
- **Cadastro Completo de Usuário:** Registro local de nome, e-mail, senha, data de nascimento e telefone com validações de dados.
- **Recuperação de Acesso:** Fluxo de redefinição de senha com validações de campos.
- **Gerenciamento de Sessão Local:** Manutenção segura da sessão ativa via `AsyncStorage` com inicialização e recuperação transparente.
- **Exclusão de Conta com Confirmação:** Remoção definitiva do perfil de usuário com exclusão em cascata (`ON DELETE CASCADE`) de todas as tabelas relacionadas no SQLite.

### 2.2 Dashboard Financeiro (`DashboardScreen.tsx`)
- **Cabeçalho Global com Identidade:** Logotipo oficial Nexo com saudação dinâmica conforme o período do dia (Bom dia, Boa tarde, Boa noite).
- **Cartão de Saldo Consolidado:** Cálculo dinâmico do saldo atual a partir do histórico de receitas e despesas registradas.
- **Modo Privacidade:** Botão para ocultar/exibir valores numéricos (`toggleHideBalance`) com preservação da preferência do usuário.
- **Resumo Mensal:** Cartões comparativos de total de receitas e total de despesas do mês corrente.
- **Score de Saúde Financeira:** Algoritmo ponderado (0 a 100) que analisa a taxa de poupança mensal, o respeito aos tetos orçamentários e a consistência financeira.
- **Calendário de Gastos:** Visualização diária das despesas ao longo do mês selecionado.
- **Extrato Resumido:** Listagem das transações mais recentes com badge semântico de categoria e toque rápido para edição.

### 2.3 Gestão de Lançamentos e Extrato (`TransactionsScreen.tsx`)
- **Ação Rápida Flutuante (+):** Botão central em destaque na barra de navegação inferior acessível a partir de qualquer aba do aplicativo.
- **Modal Completo de Lançamento (`TransactionModal.tsx`):**
  - Definição de tipo (Receita ou Despesa) e valor monetário com teclado numérico formatado.
  - Seleção entre categorias semânticas com ícones vetoriais padronizados.
  - Atribuição de data de vencimento ou competência.
  - Marcação de recorrência mensal e gastos frequentes.
  - Simulador de compras parceladas com distribuição programada.
  - Atalhos de valores rápidos (`+R$ 10`, `+R$ 50`, `+R$ 100`).
- **Filtros Combinados:**
  - Por tipo de movimentação: Todas, Receitas, Despesas.
  - Por período: Todos, 7 dias, 15 dias, 30 dias ou Mês Atual.
  - Por categoria específica.
- **Busca Textual Dinâmica:** Pesquisa em tempo real pelo título ou descrição do lançamento.
- **Edição e Exclusão Segura:** Edição de quaisquer atributos de lançamentos existentes e exclusão com diálogo modal de confirmação (`ConfirmDialog.tsx`).

### 2.4 Planejamento Orçamentário e Metas (`PlanningScreen.tsx`)
- **Orçamentos por Categoria (`BudgetModal.tsx`):**
  - Definição de limites mensais por categoria de gasto (alimentação, moradia, transporte, etc.).
  - Barra de progresso com cálculo proporcional real, incluindo suporte visual a estouros acima de 100% (ex: `115% utilizado`).
  - Alerta instrutivo (`!`) para categorias que atingiram mais de 80% ou 100% do teto estipulado, com atalho direto para readequação.
- **Metas Financeiras e Aporte Automático (`GoalModal.tsx`):**
  - Cadastro de objetivos com nome, valor-alvo, prazo e personalização visual (ícone e cor).
  - Barra de progresso percentual e cálculo de saldo restante.
  - **Aporte Rápido Integrado:** Bloco com campo monetário para aporte direto, que desconta automaticamente o valor do saldo geral e gera o lançamento correspondente no extrato de forma atômica no SQLite.
- **Simulador Financeiro (`SimulatorModal.tsx`):**
  - Ferramenta para simulação de impacto de novas compras ou parcelamentos no orçamento mensal antes de efetivar o gasto.

### 2.5 Relatórios e Análises (`ReportsScreen.tsx`)
- **Aba Geral:** Visão consolidada de receitas vs. despesas, médias diárias e distribuição por categorias.
- **Aba Saúde & Evolução:** Integração do Score de Saúde Financeira, diagnósticos acionáveis e gráfico de evolução patrimonial ao longo do tempo.
- **Aba Despesas:** Gráfico circular vetorial em SVG nativo (`TopExpensesPie.tsx`) destacando as maiores saídas e agrupamento de "Outros", acompanhado do comparativo de consumo semanal (`WeeklyComparisonCard.tsx`).

### 2.6 Configurações e Preferências (`SettingsScreen.tsx` e `ProfileEditScreen.tsx`)
- **Controle de Aparência (Modo Claro / Escuro / Sistema):** Seletor de tema com 3 opções independentes sincronizadas com o estado global e persistidas no `AsyncStorage`.
- **Edição de Perfil Cadastral:** Atualização de dados pessoais e geração dinâmica de avatar com iniciais do nome (`UserInitialsAvatar.tsx`).
- **Limite Global de Gastos:** Configuração de teto global mensal para alerta e cálculo de métricas de saúde financeira.
- **Tutorial de Boas-vindas (`OnboardingModal.tsx`):** Modal interativo guiado explicando os principais recursos do aplicativo, acessível a qualquer momento.
- **Restauração de Dados de Demonstração:** Função para recarregar o dataset completo de teste com 1 toque.

### 2.7 Acessibilidade e Engenharia de Interface
- **Conformidade WCAG 2.2 AA:** Razão de contraste superior a `4.5:1` para textos normais e `3.0:1` para elementos gráficos nos modos claro e escuro.
- **Barra de Fechamento de Teclado (`KeyboardDoneAccessory.tsx`):** Barra de acessórios superior integrada em todos os inputs numéricos e de data, permitindo fechar o teclado com o botão "Concluído" no iOS e Android.
- **Respeito a Movimento Reduzido:** Suporte automático à preferência do sistema operacional (`useReducedMotionPreference`), desabilitando molas e transições dinâmicas para usuários com sensibilidade vestibular.
- **Zero Emojis:** Interface limpa e padronizada utilizando exclusivamente ícones vetoriais da biblioteca Feather (`@expo/vector-icons`).

---

## 3. Stack Tecnológica e Dependências

A stack tecnológica foi selecionada com base em estabilidade, conformidade com a versão mais recente do ecossistema Expo e respeito às diretrizes de sustentabilidade de software (Green UX).

| Categoria | Tecnologia / Biblioteca | Versão | Função no Projeto |
| :--- | :--- | :--- | :--- |
| **Framework Mobile** | **Expo** | `~58.0.19` | Plataforma de desenvolvimento e runtime mobile gerenciado. |
| **Biblioteca Base** | **React Native** | `0.88.0` | Framework de renderização nativa multiplataforma. |
| **Linguagem** | **TypeScript** | `~6.0.3` | Tipagem estática rigorosa em todo o código (`strict: true`). |
| **Banco de Dados** | **expo-sqlite** | `~58.0.14` | Banco relacional SQL embutido com suporte a transações atômicas e chaves estrangeiras. |
| **Sessão Local** | **@react-native-async-storage/async-storage** | `2.2.0` | Persistência de chaves de sessão e preferência de tema visual. |
| **Navegação** | **React Navigation** | `^7.21.0` | Arquitetura de rotas desacoplada em pilhas nativas (`native-stack`) e abas inferiores (`bottom-tabs`). |
| **Animações** | **react-native-reanimated** | `4.7.1` | Motor de micro-interações fluidas operando nativamente na thread de UI. |
| **Gráficos** | **react-native-svg** | `15.16.0` | Renderização vetorial leve de gráficos donut e área sem overhead de webviews. |
| **Ícones Vetoriais** | **@expo/vector-icons** | `^15.0.2` | Conjunto de glifos vetoriais consistentes da biblioteca Feather. |
| **Túnel de Rede** | **@expo/ngrok** | `^4.1.3` | Roteamento seguro de desenvolvimento para testes remotos via Expo Go. |

---

## 4. Arquitetura e Organização do Código

O projeto adota uma arquitetura modular em camadas, garantindo separação estrita de responsabilidades entre regras de negócio, persistência e componentes de visualização:

```text
App Gestão Financeira/
├── App.tsx                     # Ponto central de composição de Providers e AppNavigator
├── index.ts                    # Registro e inicialização do entry point do Expo
├── app.json                    # Metadados do Expo (SDK 58, ícones, splash)
├── package.json                # Declaração estrita de dependências e scripts de execução
├── tsconfig.json               # Configuração do compilador TypeScript (strict: true)
├── assets/
│   └── images/                 # Logotipos oficiais e ícones da aplicação
└── src/
    ├── components/             # Componentes modulares reutilizáveis de interface
    │   ├── AnimatedValue.tsx   # Animação numérica com interpolação suave
    │   ├── AppButton.tsx       # Botão padrão acessível com estados de foco e toque
    │   ├── AppCard.tsx         # Contêiner em superfície card com elevação padronizada
    │   ├── AppInput.tsx        # Input de formulário com máscaras monetárias e rótulos
    │   ├── BudgetModal.tsx     # Modal de gestão de orçamentos por categoria
    │   ├── CategoryBadge.tsx   # Selo semântico de identificação de categorias
    │   ├── ConfirmDialog.tsx   # Modal de confirmação para ações destrutivas
    │   ├── CustomBottomTab.tsx # Barra de navegação inferior com botão central destacado
    │   ├── GlobalHeader.tsx    # Cabeçalho unificado com saudação e atalho de configurações
    │   ├── GoalModal.tsx       # Modal de metas com aporte rápido integrado
    │   ├── KeyboardDoneAccessory.tsx # Acessório nativo de fechamento de teclado numérico
    │   ├── NexoLogo.tsx        # Logotipo em código vetorial com micro-interação
    │   ├── PatrimonyChart.tsx  # Gráfico vetorial de área de evolução patrimonial
    │   ├── ProgressBar.tsx     # Barra de progresso com suporte a estouros percentuais
    │   ├── TopExpensesPie.tsx  # Gráfico donut vetorial em SVG de maiores despesas
    │   ├── TransactionModal.tsx# Modal completo de receitas e despesas
    │   └── WeeklyComparisonCard.tsx # Comparativo de consumo por semanas
    ├── constants.ts            # Dicionários semânticos (categorias, tetos e mapeamentos)
    ├── contexts/               # Gerenciamento de estado global reativo
    │   ├── AuthContext.tsx     # Autenticação, sessão e perfil do usuário
    │   ├── FinanceContext.tsx  # Lançamentos, metas, orçamentos e métricas
    │   └── ThemeContext.tsx    # Provedor dinâmico de tema (Claro / Escuro / Sistema)
    ├── data/                   # Camada de dados e persistência relacional
    │   ├── database.ts         # Singleton SQLite, DDL de tabelas e repositórios
    │   └── seed.ts             # Dataset demonstrativo pré-populado para avaliação
    ├── models.ts               # Interfaces e tipos de domínio (Transaction, Goal, Budget, User)
    ├── navigation.tsx          # Roteamento central e navegação por pilhas e abas
    ├── screens/                # Telas de interface organizadas por contexto
    │   ├── auth/               # LoginScreen, RegisterScreen, ForgotPasswordScreen
    │   ├── main/               # DashboardScreen, PlanningScreen, TransactionsScreen, ReportsScreen
    │   └── settings/           # SettingsScreen, ProfileEditScreen
    ├── theme.ts                # Tokens de design (cores WCAG, tipografia, espaçamentos)
    ├── types/                  # Contratos técnicos de tipagem
    │   ├── assets.d.ts         # Tipagem para assets de imagem
    │   └── navigation.ts       # Contratos de parâmetros de rota do React Navigation
    └── utils/                  # Utilitários de domínio
        ├── analytics.ts        # Cálculo de métricas, scores e diagnósticos
        ├── formatters.ts       # Máscaras de moeda BRL, datas ISO e helpers
        └── index.ts            # Ponto de exportação unificado dos utilitários
```

### Modelo de Dados Relacional (SQLite)

O banco de dados local (`gestao_financeira.db`) implementa quatro tabelas relacionais com integridade referencial estrita e índices de performance:

1. **`users`:** Dados do perfil cadastral, limites globais e flags de privacidade.
2. **`transactions`:** Registros de receitas e despesas vinculados ao usuário com campos de categorização, data, recorrência e parcelamento.
3. **`financial_goals`:** Metas com valor-alvo, aportes correntes, prazo e personalização semântica.
4. **`category_budgets`:** Tetos mensais vinculados à chave única `(userId, categoryId, monthYear)`.

---

## 5. Pré-requisitos de Ambiente

Para executar o projeto em ambiente de desenvolvimento local, certifique-se de possuir:

- **Node.js:** Versão 18 LTS ou superior (recomendado Node.js 20 LTS ou 24 LTS).
- **Gerenciador de Pacotes:** `npm` (versão 9 ou superior).
- **Aplicativo Expo Go:** Instalado em smartphone físico (Android ou iOS), atualizado para compatibilidade com o **Expo SDK 58**.
- **Opcional (Emuladores):** Android Studio (AVD) ou Xcode (Simulator).

---

## 6. Guia de Instalação e Execução

Siga os passos abaixo para configurar e inicializar o projeto:

### Passo 1 — Obter o Código-Fonte
```bash
git clone https://github.com/Elton1466/app-gestao-financeira-mobile.git
cd "App Gestão Financeira"
```

### Passo 2 — Instalação das Dependências
Instale as dependências declaradas no `package.json`:
```bash
npm install
```

### Passo 3 — Verificação Estática de Tipagem (Recomendado)
Execute a checagem do compilador TypeScript para garantir a integridade dos tipos:
```bash
npm run typecheck
```

### Passo 4 — Inicialização do Servidor de Desenvolvimento

#### Opção A: Execução em Rede Local (Recomendado — Sem necessidade de login no terminal)
Recomendado quando o smartphone de testes e o computador de desenvolvimento compartilham a mesma rede Wi-Fi. O modo LAN opera diretamente sem exigir criação ou autenticação de conta Expo no terminal:
```bash
npx expo start --lan
```
*(ou simplesmente `npm start`)*

#### Opção B: Execução via Túnel (Para redes móveis 4G/5G ou redes com isolamento de clientes)
Utiliza o `@expo/ngrok` para criar uma ponte segura de comunicação quando os dispositivos estão em sub-redes distintas:
```bash
npx expo start --tunnel
```

### Passo 5 — Abertura no Dispositivo
1. Com o terminal exibindo o QR Code do Metro Bundler:
   - **Android:** Abra o aplicativo **Expo Go** e utilize a função **"Scan QR code"**.
   - **iOS:** Abra o aplicativo nativo da **Câmera**, aponte para o QR Code e confirme a abertura no **Expo Go**.
2. **Emuladores Desktop:** Pressione a tecla `a` no terminal para inicializar no emulador Android ou a tecla `i` para o simulador iOS.

---

## 7. Configuração de Ambiente

O **Nexo** opera sob o paradigma **100% offline-first**:
- **Variáveis de Ambiente:** Nenhuma variável de ambiente (`.env`) é necessária para a execução completa das rotas e regras de negócio.
- **Serviços Externos:** Não há dependência de APIs em nuvem, bancos remotos ou chaves de terceiros proprietárias. Toda a inicialização e persistência ocorrem no banco SQLite local embarcado.

---

## 8. Credenciais de Teste para Avaliação

O aplicativo inicializa automaticamente uma carga rica de dados de demonstração no SQLite para possibilitar uma avaliação imediata de todas as telas, relatórios e cálculos financeiros:

- **E-mail de Teste:** `teste@email.com`
- **Senha:** `123456`

> **Dica:** Na tela de Login, utilize o atalho **"Acessar Conta Demo"** para preencher automaticamente as credenciais. Caso deseje reiniciar o dataset na conta ativa a qualquer momento, acesse `Configurações > Restaurar Dados de Demonstração`. Novos usuários também podem se cadastrar livremente clicando em **"Criar conta"**.

---

## 9. Qualidade de Código e Segurança

- **Tipagem Estática Rigorosa:** Todo o código é escrito sob o modo estrito do TypeScript (`"strict": true` no `tsconfig.json`). A validação contínua pode ser acionada via `npm run typecheck`.
- **Privacidade por Design (LGPD):** Os dados financeiros, lançamentos e metas não trafegam pela rede nem são enviados a servidores externos.
- **Integridade de Sessão:** A chave de sessão armazenada no `AsyncStorage` gerencia exclusivamente o identificador local do usuário, sem expor senhas em texto puro.
- **Validação e Sanitização:** Todos os inputs contam com restrições de tipo, limites de tamanho e sanitização contra caracteres inválidos.
- **Exclusão Transparente:** O usuário possui o direito de excluir integralmente sua conta e registros a qualquer momento através das Configurações, acionando remoção atômica no banco SQLite.

---

## 10. Licença e Autoria

Este projeto foi desenvolvido estritamente para fins acadêmicos e educacionais no **Instituto Federal de Educação, Ciência e Tecnologia de São Paulo (IFSP — Campus São Paulo)** pelos estudantes:

- **Andrey Gustavo Segantin dos Santos**
- **Elton Lima Araujo**
- **João Gustavo dos Santos**

Declaração de uso restrito (`"private": true` no `package.json`). Todos os direitos reservados aos autores.
