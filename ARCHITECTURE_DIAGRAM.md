# 🏗️ Arquitetura Page Object Model - Diagrama Visual

## 📊 Hierarquia de Classes

```
┌─────────────────────────────────────────────────────────┐
│                      BasePage                           │
│  (Classe abstrata com métodos comuns)                   │
├─────────────────────────────────────────────────────────┤
│ ✅ Navegação: goto(), waitForURL()                     │
│ ✅ Waiters: waitForElement(), waitForCondition()       │
│ ✅ Interações: click(), fill(), clear(), type()        │
│ ✅ Leitura: getText(), getAttribute(), isVisible()     │
│ ✅ Assertions: expectToBeVisible(), expectToContain... │
│ ✅ Utilitários: takeScreenshot(), logging()            │
└─────────────────────────────────────────────────────────┘
         ▲
         │ extends
    ┌────┴────────────────────────────────────────┐
    │                                             │
┌───┴──────────────────┐        ┌────────────────┴──────┐
│   LoginPage          │        │   DashboardPage       │
├──────────────────────┤        ├───────────────────────┤
│ Locators:            │        │ Locators:             │
│ - usernameInput      │        │ - userGreeting        │
│ - passwordInput      │        │ - logoutButton        │
│ - submitButton       │        │ - profileDropdown     │
│ - errorMessage       │        │ - settingsLink        │
│                      │        │                       │
│ Métodos:             │        │ Métodos:              │
│ - login()            │        │ - logout()            │
│ - fillUsername()     │        │ - openProfileMenu()   │
│ - fillPassword()     │        │ - goToSettings()      │
│ - verifyPageLoaded() │        │ - verifyWelcomeMsg()  │
│ - verifyError...()   │        │                       │
└──────────────────────┘        └───────────────────────┘
```

---

## 🔄 Fluxo de Teste com POM

```
┌─────────────────────────────────────────────────────────┐
│                  Teste (Test File)                      │
└──────────────────────┬──────────────────────────────────┘
                       │
                ┌──────▼──────┐
                │  beforeEach │
                │   Setup     │
                └──────┬──────┘
                       │
      ┌────────────────┼────────────────┐
      │                │                │
┌─────▼──────┐  ┌──────▼──────┐  ┌─────▼──────┐
│  ARRANGE   │  │     ACT     │  │   ASSERT   │
├────────────┤  ├─────────────┤  ├────────────┤
│ Dados      │  │ Ações do    │  │ Validar    │
│ Précondi-  │  │ usuário     │  │ resultado  │
│ ções       │  │ através da  │  │ usando:    │
│            │  │ Page Object │  │            │
│ Page       │  │             │  │ • expect() │
│ Object     │  │ • login()   │  │            │
│ criada     │  │ • navigate()│  │ • page     │
│            │  │ • fill()    │  │   Object   │
│ verifyXXX()│  │ • click()   │  │   verify() │
│            │  │             │  │            │
└────────────┘  └─────────────┘  └────────────┘
```

---

## 🎯 Padrão AAA (Arrange-Act-Assert)

```typescript
test('exemplo do padrão AAA', async ({ page }) => {

  // 1️⃣ ARRANGE - Preparar
  // ════════════════════════════════════════════════════
  const loginPage = new LoginPage(page);
  const testUser = { email: 'user@test.com', password: 'pass123' };
  
  await loginPage.navigateToLogin();
  await loginPage.verifyPageLoaded();
  
  
  // 2️⃣ ACT - Agir
  // ════════════════════════════════════════════════════
  await loginPage.login(testUser.email, testUser.password);
  
  
  // 3️⃣ ASSERT - Validar
  // ════════════════════════════════════════════════════
  await loginPage.verifyNoErrorMessage();        // Page assertion
  await expect(page).toHaveURL(/dashboard/);     // Test assertion
});
```

---

## 📍 Locators - Prioridade e Resiliência

```
┌─────────────────────────────────────────┐
│         MAIS RESILIENTE                 │
├─────────────────────────────────────────┤
│ 1. getByRole()                          │ ✅ Melhor
│    - Acessível a usuários               │
│    - Menos propenso a falhas            │
│                                         │
│ 2. getByLabel()                         │ ✅ Bom
│    - Acessível por label                │
│    - Semântico                          │
│                                         │
│ 3. getByTestId()                        │ ✅ OK
│    - Propositalmente criado para testes │
│    - Independente de UI                 │
│                                         │
│ 4. getByPlaceholder()                   │ ⚠️  Usar com cuidado
│    - Pode mudar com design              │
│                                         │
│ 5. CSS/XPath                            │ ❌ Evitar
│    - Muito frágil                       │
│    - Quebra com mudanças de layout      │
├─────────────────────────────────────────┤
│         MENOS RESILIENTE                │
└─────────────────────────────────────────┘
```

**Exemplo:**
```typescript
// ✅ EXCELENTE - Por role
const loginButton = page.getByRole('button', { name: /login|sign in/i });

// ✅ BOM - Por label
const emailInput = page.getByLabel(/email|username/i);

// ✅ ACEITÁVEL - Por testId
const errorMsg = page.locator('[data-testid="error-message"]');

// ❌ RUIM - Por seletor CSS
const button = page.locator('div.form > button:nth-child(2)');
```

---

## 🔍 Diferença: Page Object vs Test

```
┌──────────────────────────────────────────────────────────┐
│                    PAGE OBJECT                           │
├──────────────────────────────────────────────────────────┤
│ O QUÊ: Encapsula interação com UI                        │
│ ONDE: src/pages/LoginPage.ts                             │
│ FOCO: Estado e comportamento da página                   │
│ EXEMPLO:                                                 │
│   async verifyErrorMessageDisplayed(text) {              │
│     await this.expectToBeVisible(this.errorMessage);     │
│     await this.expectToContainText(this.errorMessage,    │
│                                    text);                │
│   }                                                      │
│ REUTILIZAÇÃO: ✅ Múltiplos testes                       │
│ LOGGING: ✅ Automático                                  │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│                        TESTE                             │
├──────────────────────────────────────────────────────────┤
│ O QUÊ: Valida resultado final de negócio                │
│ ONDE: tests/login.spec.ts                                │
│ FOCO: Comportamento esperado da aplicação                │
│ EXEMPLO:                                                 │
│   await loginPage.login('user@test.com', 'pass123');     │
│   await expect(page).toHaveURL(/dashboard/);             │
│   await expect(page.getByText('Welcome')).toBeVisible(); │
│ REUTILIZAÇÃO: ❌ Específico do teste                     │
│ LOGGING: Manual (se necessário)                          │
└──────────────────────────────────────────────────────────┘
```

---

## 🌳 Estrutura de Arquivos

```
playwright-ts-portfolio/
│
├── src/
│   └── pages/
│       ├── BasePage.ts          ← Classe base com métodos comuns
│       ├── LoginPage.ts         ← Page object para login
│       └── ExamplePages.ts      ← Exemplos adicionais
│
├── tests/
│       ├── login.spec.ts        ← Testes básicos
│       └── advanced-examples.spec.ts  ← Padrões avançados
│
├── docs/
│       └── POM_ARCHITECTURE.md  ← Documentação completa
│
├── playwright.config.ts         ← Config do Playwright
├── tsconfig.json                ← Config do TypeScript
├── package.json                 ← Dependências
│
├── QUICK_REFERENCE.md           ← Este guia
└── README.md
```

---

## 💡 Tipagem Forte - Benefícios

```typescript
// ❌ Erro - Detectado em tempo de compilação
await loginPage.login(123, true);
// TS2345: Argument of type 'number' is not assignable to parameter of type 'string'

// ❌ Erro - Método não existe
await loginPage.loginWithGoogle();
// TS2339: Property 'loginWithGoogle' does not exist

// ✅ Correto - TypeScript valida
async login(
  username: string,      // ← Tipado
  password: string,      // ← Tipado
  rememberMe: boolean = false  // ← Tipado com default
): Promise<void>        // ← Retorno tipado

await loginPage.login('user@test.com', 'pass123');  // ✅ Válido
await loginPage.login('user@test.com', 'pass123', true);  // ✅ Válido
```

---

## 🔐 Encapsulamento - Locators Privados

```typescript
// ❌ RUIM - Testes acessam locators diretamente
test('login', async ({ page }) => {
  const usernameInput = page.getByLabel(/email/);
  await usernameInput.fill('user@test.com');
  // Problema: Se o seletor mudar, múltiplos testes quebram
});

// ✅ BOM - Locators encapsulados na page
export class LoginPage extends BasePage {
  private readonly usernameInput: Locator;  // ← Private
  
  async fillUsername(username: string): Promise<void> {
    await this.fill(this.usernameInput, username);
  }
}

test('login', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.fillUsername('user@test.com');
  // Se o seletor mudar, só LoginPage precisa atualizar
});
```

---

## 📝 Logging Automático

```
Timeline de Execução:
═══════════════════════════════════════════════════════════

[2026-01-29T10:30:45.123Z] Navegando para: /login
                          └─ goto() automaticamente loga

[2026-01-29T10:30:46.456Z] Aguardando elemento visível: pageTitle
                          └─ waitForElement() loga

[2026-01-29T10:30:47.789Z] Preenchendo campo username com: ***
                          └─ fill() loga (sem exposição de senha)

[2026-01-29T10:30:48.012Z] Preenchendo campo password com: ***
                          └─ fill() loga

[2026-01-29T10:30:48.234Z] Clicando em: botão de login
                          └─ click() loga

[2026-01-29T10:30:49.567Z] Aguardando carregamento completar...
                          └─ waitForLoadingComplete() loga

✅ Teste passou - Redirecionado para /dashboard
```

---

## 🚀 Fluxo Completo Exemplo

```
╔════════════════════════════════════════════════════════════╗
║               FLUXO COMPLETO DE LOGIN                      ║
╚════════════════════════════════════════════════════════════╝

test('successful login with remember me', async ({ page }) => {

  ┌─ SETUP ─────────────────────────────────────────────┐
  │ const loginPage = new LoginPage(page);               │
  │ const dashboardPage = new DashboardPage(page);       │
  └─────────────────────────────────────────────────────┘

  ┌─ PAGE 1: LOGIN ─────────────────────────────────────┐
  │ await loginPage.navigateToLogin();                   │
  │     ↓ goto('/login')                                │
  │     ✅ [10:30:45] Navegando para: /login            │
  │                                                      │
  │ await loginPage.verifyPageLoaded();                 │
  │     ↓ waitForElement(pageTitle)                    │
  │     ✅ [10:30:46] Aguardando elemento visível       │
  │                                                      │
  │ await loginPage.login(email, password, true);       │
  │     ↓ fill(usernameInput, email)                    │
  │     ✅ [10:30:47] Preenchendo campo username        │
  │     ↓ fill(passwordInput, password)                 │
  │     ✅ [10:30:48] Preenchendo campo password        │
  │     ↓ click(rememberMeCheckbox)                     │
  │     ✅ [10:30:48] Clicando em: checkbox Lembrar-me  │
  │     ↓ click(submitButton)                           │
  │     ✅ [10:30:49] Clicando em: botão de login       │
  │     ↓ waitForLoadingComplete()                      │
  │     ✅ [10:30:50] Aguardando carregamento...        │
  │                                                      │
  │ await loginPage.verifyNoErrorMessage();             │
  │     ✅ [10:30:51] Confirmado: sem mensagem de erro  │
  │                                                      │
  │ RESULTADO: ✅ Redirecionado para /dashboard         │
  └─────────────────────────────────────────────────────┘

  ┌─ PAGE 2: DASHBOARD ─────────────────────────────────┐
  │ await dashboardPage.verifyWelcomeMessage(email);    │
  │     ✅ [10:30:52] Validando boas-vindas para user   │
  │                                                      │
  │ await dashboardPage.logout();                       │
  │     ✅ [10:30:53] Clicando em: botão de logout      │
  │     ✅ [10:30:54] Aguardando URL: /login            │
  │                                                      │
  │ RESULTADO: ✅ Retornou ao login                     │
  └─────────────────────────────────────────────────────┘

  ┌─ ASSERTION ─────────────────────────────────────────┐
  │ expect(page).toHaveURL(/login/);                     │
  │ ✅ URL confirmada: /login                           │
  └─────────────────────────────────────────────────────┘

});
```

---

## ✨ Pontos-Chave da Implementação

| Aspecto | Implementação |
|---------|--------------|
| **Herança** | LoginPage herda de BasePage |
| **Encapsulamento** | Locators são `private readonly` |
| **Locators** | `getByRole` > `getByLabel` > `getByTestId` |
| **Métodos de Ação** | `login()`, `fillUsername()`, `clickButton()` |
| **Assertions na Page** | `verifyPageLoaded()`, `verifyErrorMessage()` |
| **Assertions no Teste** | `expect(page).toHaveURL()`, `expect(locator).toBeVisible()` |
| **Tipagem** | Forte em todos os parâmetros e retornos |
| **Logging** | Automático em cada ação |
| **Documentação** | JSDoc para cada método público |
| **Exemplos** | Básicos e avançados fornecidos |

---

**Esta arquitetura fornece uma base sólida, escalável e fácil de manter para testes de automação com Playwright e TypeScript.** 🎉
