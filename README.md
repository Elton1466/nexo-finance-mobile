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

O **Nexo** é um aplicativo mobile nativo desenvolvido para auxiliar pessoas a compreenderem, organizarem e planejarem sua vida financeira com autonomia, simplicidade e privacidade.

O projeto originou-se da investigação acadêmica em **Interação Humano-Computador (IHC)** e **Desenvolvimento em Dispositivos Móveis (SPODEDM)** sobre o fenômeno da **"invisibilidade dos gastos"**: com a proliferação de pagamentos instantâneos (Pix), cartões por aproximação (NFC), assinaturas recorrentes e compras parceladas, microdespesas diárias passam despercebidas, comprometendo o orçamento mensal antes que o usuário consiga reagir.

### Pilares de Solução

- **Visibilidade Imediata:** Centralização em tempo real de receitas, despesas, saldos consolidados e tetos de categorias.
- **Funcionamento Offline-First:** Persistência relacional local robusta em SQLite (`expo-sqlite`). Os dados do usuário pertencem ao seu dispositivo, dispensando dependência de conexões de internet ativas ou tráfego indevido de dados em nuvem.
- **Controle sem Julgamento:** Linguagem empática, neutra e instrutiva, transformando limites atingidos em diagnósticos acionáveis.
- **Transparência Matemática:** Fórmulas claras, saldo calculado a partir dos lançamentos efetivos e sem truncamento artificial de dados nos gráficos.
- **Acessibilidade Universal e Green UX:** Conformidade estrita com as diretrizes WCAG 2.2 AA/AAA, alvos de toque adequados, suporte à preferência de movimento reduzido do sistema e uso eficiente de recursos computacionais através de gráficos vetoriais nativos em SVG.

---

## 2. Contexto Institucional e Autoria

Projeto concebido e implementado no âmbito do **Instituto Federal de Educação, Ciência e Tecnologia de São Paulo (IFSP)**:

- **Instituição:** Instituto Federal de Educação, Ciência e Tecnologia de São Paulo — Campus São Paulo
- **Curso:** Tecnologia em Análise e Desenvolvimento de Sistemas (TADS)
- **Disciplinas Integradas:**
  - **SPODEDM** — Desenvolvimento em Dispositivos Móveis
  - **IHC** — Interação Humano-Computador

### Autores

- **Andrey Gustavo Segantin dos Santos**
- **Elton Lima Araujo**
- **João Gustavo dos Santos**

---

## 3. Demonstração Visual

O Nexo possui identidade visual estruturada para operação em temas **Claro (Light)** e **Noturno (Dark)**, utilizando componentes vetoriais em alta fidelidade e tipografia com contraste validado.

> *Nota de documentação:* As capturas de tela das rotas em execução no Expo Go e emuladores podem ser consultadas detalhadamente nos relatórios técnicos de interface [DESIGN.md](DESIGN.md), [DIAGNOSTICO_IHC.md](DIAGNOSTICO_IHC.md) e [AVALIACAO_UX_UI.md](AVALIACAO_UX_UI.md).

---

## 4. Funcionalidades do Aplicativo

Todas as funcionalidades listadas abaixo foram implementadas em código TypeScript nativo e encontram-se plenamente operacionais.

### 4.1 Autenticação e Gestão de Conta
- **Acesso com E-mail e Senha:** Validação em tempo real de formatos de e-mail e requisitos de tamanho de senha, com feedback inline sem popups intrusivos.
- **Logotipo Reativo:** Micro-interação de escala elástica com mola (*spring scale*) via `react-native-reanimated` ao toque.
- **Botão com Transição Suave:** Contração do botão "Entrar" com indicador de atividade integrado durante a autenticação.
- **Cadastro Completo de Usuário:** Registro local de nome, e-mail, senha, data de nascimento e telefone com validações de dados.
- **Recuperação de Acesso:** Fluxo de redefinição de senha com validações de campos.
- **Gerenciamento de Sessão Local:** Manutenção segura da sessão ativa via `AsyncStorage` com inicialização e recuperação transparente.
- **Exclusão de Conta com Confirmação:** Remoção definitiva do perfil de usuário com exclusão em cascata (`ON DELETE CASCADE`) de todas as tabelas relacionadas no SQLite.

### 4.2 Dashboard Financeiro (`DashboardScreen.tsx`)
- **Cabeçalho Global com Identidade:** Logotipo oficial Nexo com saudação dinâmica conforme o período do dia (Bom dia, Boa tarde, Boa noite).
- **Cartão de Saldo Consolidado:** Cálculo dinâmico do saldo atual a partir do histórico de receitas e despesas registradas.
- **Modo Privacidade:** Botão para ocultar/exibir valores numéricos (`toggleHideBalance`) com preservação da preferência do usuário.
- **Resumo Mensal:** Cartões comparativos de total de receitas e total de despesas do mês corrente.
- **Score de Saúde Financeira:** Algoritmo ponderado (0 a 100) que analisa a taxa de poupança mensal, o respeito aos tetos orçamentários e a consistência financeira.
- **Ações Rápidas:** Acesso direto via atalhos ao modal de lançamento, criação de metas e ajuste de orçamentos.
- **Extrato Resumido:** Listagem das transações mais recentes com badge semântico de categoria.

### 4.3 Gestão de Lançamentos e Extrato (`TransactionsScreen.tsx`)
- **Ação Rápida Flutuante (+):** Botão central em destaque na barra de navegação inferior acessível a partir de qualquer aba do aplicativo.
- **Modal Completo de Lançamento (`TransactionModal.tsx`):**
  - Definição de tipo (Receita ou Despesa) e valor monetário com teclado numérico formatado.
  - Seleção entre 9 categorias semânticas com ícones vetoriais padronizados.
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

### 4.4 Planejamento Orçamentário e Metas (`PlanningScreen.tsx`)
- **Orçamentos por Categoria (`BudgetModal.tsx`):**
  - Definição de limites mensais por categoria de gasto (alimentação, moradia, transporte, etc.).
  - Barra de progresso com cálculo proporcional real, incluindo suporte visual a estouros acima de 100% (ex: `115% utilizado`).
  - Alerta instrutivo (`!`) para categorias que atingiram mais de 80% ou 100% do teto estipulado, com atalho direto para readequação.
- **Metas Financeiras (`GoalModal.tsx`):**
  - Cadastro de objetivos com nome, valor-alvo, prazo e personalização visual (ícone e cor).
  - Barra de progresso percentual e cálculo de saldo restante.
  - Aporte rápido com botões de incremento (`+R$ 50`, `+R$ 100`, `+R$ 200`, `+R$ 500`).
- **Simulador Financeiro (`SimulatorModal.tsx`):**
  - Ferramenta para simulação de impacto de novas compras ou parcelamentos no orçamento mensal antes de efetivar o gasto.

### 4.5 Relatórios, Análises e Exportação (`ReportsScreen.tsx`)
- **Gráfico de Maiores Gastos (`TopExpensesPie.tsx`):** Gráfico circular vetorial em SVG nativo destacando as três categorias com maior volume de saídas e agrupamento transparente de "Outros".
- **Evolução Patrimonial (`PatrimonyChart.tsx`):** Gráfico de linha e área vetorial com gradiente suave demonstrando a oscilação de patrimônio líquido acumulado ao longo dos meses.
- **Comparativo Semanal (`WeeklyComparisonCard.tsx`):** Análise deslizante de consumo semanal para identificar picos de gastos pontuais.
- **Exportação para Planilha Excel (`exportExcel.ts`):** Compilação estruturada de todo o histórico de lançamentos para arquivo `.xlsx` (via biblioteca `xlsx`), salvo localmente pelo `expo-file-system` e aberto no menu nativo de compartilhamento do dispositivo via `expo-sharing`.

### 4.6 Configurações e Preferências (`SettingsScreen.tsx` e `ProfileEditScreen.tsx`)
- **Controle de Aparência (Modo Claro / Escuro / Sistema):** Seletor de tema com 3 opções independentes sincronizadas com o estado global e persistidas no `AsyncStorage`.
- **Edição de Perfil Cadastral:** Atualização de dados pessoais e geração dinâmica de avatar com iniciais do nome (`UserInitialsAvatar.tsx`).
- **Limite Global de Gastos:** Configuração de teto global mensal para alerta e cálculo de métricas de saúde financeira.
- **Tutorial de Boas-vindas (`OnboardingModal.tsx`):** Modal interativo guiado explicando os principais recursos do aplicativo, acessível a qualquer momento.
- **Canal de Atendimento e Suporte (`supportRepository.ts`):** Módulo local para envio e acompanhamento de chamados de dúvida, feedback e relato de bugs.
- **Restauração de Dados de Demonstração:** Função para recarregar o dataset completo de teste com 1 toque.

### 4.7 Acessibilidade e Engenharia de Interface
- **Conformidade WCAG 2.2 AA:** Razão de contraste superior a `4.5:1` para textos normais e `3.0:1` para elementos gráficos nos modos claro e escuro.
- **Barra de Fechamento de Teclado (`KeyboardDoneAccessory.tsx`):** Barra de acessórios superior integrada em todos os inputs numéricos e de data, permitindo fechar o teclado com o botão "Concluído" no iOS e Android.
- **Respeito a Movimento Reduzido:** Suporte automático à preferência do sistema operacional (`useReducedMotionPreference`), desabilitando molas e transições dinâmicas para usuários com sensibilidade vestibular.
- **Zero Emojis:** Interface limpa e padronizada utilizando exclusivamente ícones vetoriais da biblioteca Feather (`@expo/vector-icons`).

---

## 5. Stack Tecnológica e Dependências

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
| **Exportação de Dados** | **xlsx** | `^0.18.5` | Geração de planilhas Excel estruturadas em memória. |
| **Sistema de Arquivos** | **expo-file-system** | `~58.0.11` | Gravação local dos relatórios exportados em diretório de cache/documentos. |
| **Compartilhamento** | **expo-sharing** | `~58.0.20` | Acionamento da folha nativa de compartilhamento de arquivos do sistema operacional. |
| **Ícones Vetoriais** | **@expo/vector-icons** | `^15.0.2` | Conjunto de glifos vetoriais consistentes da biblioteca Feather. |
| **Túnel de Rede** | **@expo/ngrok** | `^4.1.3` | Roteamento seguro de desenvolvimento para testes remotos via Expo Go. |

---

## 6. Arquitetura e Organização do Código

O projeto adota uma arquitetura em camadas bem definida, garantindo baixo acoplamento entre as regras de negócio, a persistência de dados e a interface gráfica do usuário.

```text
App Gestão Financeira/
├── App.tsx                     # Ponto central de composição de Providers e AppNavigator
├── index.ts                    # Registro e inicialização do entry point do Expo
├── app.json                    # Metadados do Expo (versão do SDK 58, ícones, splash)
├── package.json                # Declaração estrita de dependências e scripts de execução
├── tsconfig.json               # Configuração do compilador TypeScript (strict: true)
├── assets/
│   └── images/                 # Logotipos oficiais e ícones da aplicação em alta densidade
└── src/
    ├── @types/                 # Declarações globais de tipagem de navegação e ativos
    │   ├── assets.d.ts
    │   └── navigation.ts
    ├── components/             # Componentes modulares reutilizáveis de interface
    │   ├── animated/           # Entradas suaves, valores animados e botões interativos
    │   ├── charts/             # Gráficos de rosca (TopExpensesPie) e evolução (PatrimonyChart)
    │   ├── common/             # Primitivos de UI (AppButton, AppCard, AppInput, NexoLogo, etc.)
    │   ├── layout/             # Cabeçalho global fixo (GlobalHeader) e barra de abas (CustomBottomTab)
    │   └── modals/             # Modais de lançamento, metas, orçamentos, simulador e onboarding
    ├── constants/              # Dicionários semânticos (categorias oficiais, limites padrão)
    ├── contexts/               # Gerenciamento de estado global reativo
    │   ├── AuthContext.tsx     # Ciclo de vida da sessão e dados cadastrais
    │   ├── FinanceContext.tsx  # Estado reativo de lançamentos, metas e orçamentos
    │   └── ThemeContext.tsx    # Provedor dinâmico de tema (Claro / Escuro / Sistema)
    ├── database/               # Persistência relacional local SQLite
    │   ├── db.ts               # Conexão singleton, DDL e criação de tabelas/índices
    │   └── seed.ts             # Carga inicial, expurgo de contas legadas e dataset de 12 meses (teste@email.com)
    ├── models/                 # Interfaces de dados do domínio (Transaction, Goal, Budget, User)
    ├── navigation/             # Roteamento e transições
    │   ├── AppNavigator.tsx    # Decisão de rota (autenticado vs. não-autenticado)
    │   ├── AuthStack.tsx       # Pilha de telas de login, cadastro e recuperação
    │   └── MainTabs.tsx        # Navegação inferior por abas com botão flutuante central
    ├── repositories/           # Padrão Repository encapsulando queries parametrizadas SQL
    │   ├── budgetRepository.ts
    │   ├── goalRepository.ts
    │   ├── supportRepository.ts
    │   ├── transactionRepository.ts
    │   └── userRepository.ts
    ├── screens/                # Telas de interface organizadas por módulo
    │   ├── auth/               # LoginScreen, RegisterScreen, ForgotPasswordScreen
    │   ├── main/               # DashboardScreen, PlanningScreen, TransactionsScreen, ReportsScreen
    │   └── settings/           # SettingsScreen, ProfileEditScreen
    ├── theme/                  # Tokens de cores WCAG, tipografia de sistema, espaçamentos e motion
    └── utils/                  # Utilitários de domínio (moeda BRL, datas ISO, XLSX, health score)
```

### Modelo de Dados Relacional (SQLite)

O banco de dados local (`gestao_financeira.db`) implementa cinco tabelas relacionais com integridade referencial estrita e índices de performance:

1. **`users`:** Dados do perfil cadastral, limites globais e flags de privacidade.
2. **`transactions`:** Registros de receitas e despesas vinculados ao usuário com campos de categorização, data, recorrência e parcelamento.
3. **`financial_goals`:** Metas com valor-alvo, aportes correntes, prazo e personalização semântica.
4. **`category_budgets`:** Tetos mensais vinculados à combinação única `(userId, categoryId, monthYear)`.
5. **`support_tickets`:** Registro local de solicitações, feedbacks e dúvidas registradas no aplicativo.

---

## 7. Pré-requisitos de Ambiente

Para executar o projeto em ambiente de desenvolvimento local, certifique-se de possuir:

- **Node.js:** Versão 18 LTS ou superior (recomendado Node.js 20 LTS ou 24 LTS).
- **Gerenciador de Pacotes:** `npm` (versão 9 ou superior).
- **Aplicativo Expo Go:** Instalado em smartphone físico (Android ou iOS), atualizado para compatibilidade com o **Expo SDK 58**.
- **Opcional (Emuladores):**
  - Android Studio com dispositivo virtual (AVD) configurado.
  - Xcode com simulador iOS configurado (requer ambiente macOS).

---

## 8. Guia de Instalação e Execução

Siga os passos abaixo para configurar e inicializar o projeto:

### Passo 1 — Obter o Código-Fonte
```bash
git clone https://github.com/seu-usuario/nexo-gestao-financeira.git
cd "App Gestão Financeira"
```

### Passo 2 — Instalação das Dependências
Instale as dependências declaradas no `package.json`:
```bash
npm install
```

### Passo 3 — Verificação Estática de Tipagem (Opcional, porém recomendado)
Execute a checagem do compilador TypeScript para garantir a integridade dos tipos:
```bash
npm run typecheck
```

### Passo 4 — Inicialização do Servidor Metro Bundler
Você pode escolher a forma de execução mais adequada ao seu ambiente:

#### Opção A: Execução em Rede Local (Mesma Wi-Fi)
Recomendado quando o smartphone de testes e o computador de desenvolvimento compartilham a mesma rede local:
```bash
npm start
```
*(ou `npx expo start --clear`)*

#### Opção B: Execução via Túnel (Recomendado para Redes Móveis ou Isoladas)
Utiliza o `@expo/ngrok` para criar uma ponte segura de comunicação, ideal caso o celular esteja conectado nos dados móveis (4G/5G) ou em sub-redes distintas:
```bash
npx expo start --tunnel -c
```

### Passo 5 — Abertura no Dispositivo
1. Com o terminal exibindo o QR Code do Metro Bundler:
   - **Android:** Abra o aplicativo **Expo Go** e utilize a função "Scan QR code".
   - **iOS:** Abra o aplicativo nativo da **Câmera**, aponte para o QR Code e confirme a abertura no **Expo Go**.
2. **Emuladores Desktop:** Pressione a tecla `a` no terminal para inicializar no emulador Android ou a tecla `i` para o simulador iOS.

---

## 9. Configuração de Ambiente

O **Nexo** opera sob o paradigma **100% offline-first**:
- **Variáveis de Ambiente:** Nenhuma variável de ambiente (`.env`) é necessária para a execução completa das rotas e regras de negócio.
- **Serviços Externos:** Não há dependência de APIs em nuvem, bancos remotos ou chaves de terceiros proprietárias. Toda a inicialização e persistência ocorrem no banco SQLite local embarcado.

---

## 10. Credenciais de Teste para Avaliação

O aplicativo inicializa automaticamente uma carga rica de dados de demonstração no SQLite para possibilitar uma avaliação imediata de todas as telas, relatórios e cálculos financeiros:

- **E-mail de Teste:** `teste@email.com`
- **Senha:** `123456`

> **Nota:** Novos usuários também podem se cadastrar livremente clicando em **"Criar conta"** na tela de Login. A base local preservará as contas registradas no dispositivo. Caso deseje restaurar os dados de demonstração na conta ativa, basta acessar `Configurações > Restaurar Dados de Demonstração`.

---

## 11. Testes e Qualidade de Código

- **Tipagem Estática:** Todo o código é escrito sob o modo estrito do TypeScript (`"strict": true` no `tsconfig.json`). A validação contínua pode ser acionada via:
  ```bash
  npm run typecheck
  ```
- **Testes de Usabilidade e Avaliação Heurística:** A interface passou por testes formais de usabilidade com usuários e auditoria contra as 10 Heurísticas de Nielsen e critérios da WCAG 2.2 AA, documentados em detalhes no arquivo [DIAGNOSTICO_IHC.md](DIAGNOSTICO_IHC.md).
- **Testes Automatizados Unitários/E2E:** A configuração de pipelines de testes unitários automatizados (ex: Jest / React Native Testing Library) está prevista na esteira de evolução do projeto.

---

## 12. Segurança e Privacidade

Em conformidade com as diretrizes da LGPD (Lei Geral de Proteção de Dados):

- **Privacidade por Design:** Os dados financeiros, lançamentos e metas não trafegam pela rede nem são enviados a servidores externos.
- **Integridade de Sessão:** A chave de sessão armazenada no `AsyncStorage` armazena exclusivamente o identificador local do usuário, sem expor senhas em texto puro.
- **Validação e Sanitização:** Todos os inputs contam com restrições de tipo, limites de tamanho e sanitização contra caracteres inválidos.
- **Exclusão Transparente:** O usuário possui o direito de excluir integralmente sua conta e registros a qualquer momento através das Configurações, acionando remoção atômica no banco SQLite.

---

## 13. Roadmap de Evolução

Funcionalidades mapeadas para ciclos futuros de desenvolvimento:

- [ ] Implementação de suíte de testes unitários automatizados com Jest e React Native Testing Library.
- [ ] Autenticação biométrica local (Face ID e impressão digital via `expo-local-authentication`).
- [ ] Notificações locais programadas para alertas de vencimento de contas e acompanhamento de metas (`expo-notifications`).
- [ ] Importação de arquivos de extrato financeiro no formato padronizado `.ofx`.
- [ ] Suporte a múltiplos perfis ou contas financeiras separadas (ex: Pessoal vs. Profissional).

---

## 14. Licença

Este projeto foi desenvolvido estritamente para fins acadêmicos e educacionais no Instituto Federal de Educação, Ciência e Tecnologia de São Paulo (IFSP).

Declaração de uso restrito (`"private": true` no `package.json`). Todos os direitos são reservados aos autores.
