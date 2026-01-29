# Page Object Model (POM) - Arquitetura e Boas Práticas

## 📋 Visão Geral

Esta arquitetura implementa o **Page Object Model** (POM) com TypeScript e Playwright, focando em:
- ✅ Métodos reutilizáveis e bem tipados
- ✅ Locators modernos do Playwright
- ✅ Separação clara de responsabilidades
- ✅ Logging automático de ações
- ✅ Estratégia de assertions bem definida

---

## 🏗️ Estrutura de Classes

### **BasePage** (`src/pages/BasePage.ts`)

Classe abstrata que contém **métodos comuns** a todas as páginas.

#### Responsabilidades:
1. **Navegação**: `goto()`, `waitForURL()`
2. **Waiters**: `waitForElement()`, `waitForCondition()`, `waitForLoadingComplete()`
3. **Interações**: `click()`, `fill()`, `clear()`, `type()`
4. **Leitura**: `getText()`, `getAttribute()`, `isVisible()`, `isEnabled()`
5. **Assertions**: `expectToBeVisible()`, `expectToContainText()`, `expectToBeAtURL()`, etc.
6. **Utilitários**: `takeScreenshot()`, logging automático

#### Características:

```typescript
// Tipagem forte em todos os métodos
async click(locator: Locator, description?: string): Promise<void>
async fill(locator: Locator, value: string, description?: string): Promise<void>
async expectToContainText(locator: Locator, text: string): Promise<void>

// Logging automático com timestamp
this.logger(`[LoginPage] Clicando em: botão de login`);
```

---

### **LoginPage** (`src/pages/LoginPage.ts`)

Herda de `BasePage` e implementa métodos específicos da página de login.

#### Locators (Private Readonly):
```typescript
private readonly usernameInput: Locator;
private readonly passwordInput: Locator;
private readonly submitButton: Locator;
private readonly errorMessage: Locator;
```

#### Métodos de Ação:
- `navigateToLogin()` - Navega e valida pré-condições
- `login(username, password, rememberMe?)` - Fluxo completo de login
- `fillUsername()`, `fillPassword()` - Preenchimento individual
- `clickLoginButton()`, `clickForgotPassword()` - Cliques em botões

#### Métodos de Validação (Assertions):
- `verifyPageLoaded()` - Valida carregamento da página
- `verifyErrorMessageDisplayed()` - Valida mensagem de erro
- `verifyLoginButtonIsEnabled()` - Valida estado do botão
- `verifyFieldsAreEmpty()` - Valida campos vazios

---

## 🎯 Estratégia de Assertions

### **Assertions NA PAGE** (verifyXXX)

✅ **Quando usar:**
- Validações de **estado da UI**
- Condições que são **reutilizáveis** em múltiplos testes
- **Pré-condições** para ações

```typescript
// Na Page
async verifyErrorMessageDisplayed(expectedText: string): Promise<void> {
  await this.expectToBeVisible(this.errorMessage);
  await this.expectToContainText(this.errorMessage, expectedText);
}

// No teste
await loginPage.verifyErrorMessageDisplayed('Invalid credentials');
```

**Benefícios:**
- Logging automático
- Reutilizável
- Encapsula complexidade
- Fácil manutenção

---

### **Assertions NO TESTE** (expect)

✅ **Quando usar:**
- Validações de **resultado de negócio**
- **Redirecionamentos** após ações
- Comportamentos **específicos do teste**

```typescript
// Validação de negócio (no teste)
await expect(page).toHaveURL(/dashboard/);

// Validação de elemento específico (no teste)
await expect(locator).toContainText('Welcome, user@example.com');
```

**Benefícios:**
- Clareza do resultado esperado
- Foco no teste, não na implementação
- Erros detalhados quando falham

---

## 💡 Exemplo Completo de Uso

```typescript
test('should login successfully with remember me', async ({ page }) => {
  // ARRANGE
  const loginPage = new LoginPage(page);

  // ACT
  await loginPage.navigateToLogin();           // Navega e valida pré-condições
  await loginPage.verifyPageLoaded();          // Assert da page
  await loginPage.login('user@example.com', 'password123', true);

  // ASSERT (negócio)
  await expect(page).toHaveURL(/dashboard/);   // Assert do teste
});

test('should display error on invalid login', async ({ page }) => {
  // ARRANGE
  const loginPage = new LoginPage(page);
  await loginPage.navigateToLogin();

  // ACT
  await loginPage.fillUsername('invalid@example.com');
  await loginPage.fillPassword('wrongpassword');
  await loginPage.clickLoginButton();

  // ASSERT (usando método da page - mais reutilizável)
  await loginPage.verifyErrorMessageDisplayed('Invalid credentials');
  
  // ASSERT (negócio - continua na mesma URL)
  await expect(page).toHaveURL(/login/);
});
```

---

## 🔑 Locators Modernos do Playwright

### Ordem de Preferência (Do melhor ao pior):

```typescript
// 1️⃣ MELHOR: getByRole - Mais acessível e resiliente
const submitButton = page.getByRole('button', { name: /login|sign in/i });

// 2️⃣ getByLabel - Para inputs com labels
const usernameInput = page.getByLabel(/username|email/i);

// 3️⃣ getByTestId - Para elementos sem role/label semântico
const errorMessage = page.locator('[data-testid="error-message"]');

// 4️⃣ getByPlaceholder - Como último recurso para inputs
const searchInput = page.getByPlaceholder('Search...');

// 5️⃣ EVITAR: CSS/XPath - Frágeis e difíceis de manter
const button = page.locator('div.container > button:nth-of-type(2)'); // ❌ Ruim
```

---

## 🎨 Tipagem Forte - Benefícios

```typescript
// ✅ Tipagem forte previne erros em tempo de compilação

// Erro detectado durante desenvolvimento
await loginPage.login(12345, true);  // ❌ Erro: esperado string, recebeu number

// Métodos bem documentados com autocompletar
async login(
  username: string,      // ✓ Claro
  password: string,      // ✓ Claro
  rememberMe: boolean = false  // ✓ Opcional, claro
): Promise<void>

// Retornos tipados
async getErrorMessage(): Promise<string> {
  return this.getText(this.errorMessage);
}
```

---

## 📝 Logging Automático

Cada ação é automaticamente registrada com timestamp:

```
[2026-01-29T10:30:45.123Z] [LoginPage] Navegando para: /login
[2026-01-29T10:30:46.456Z] [LoginPage] Aguardando elemento visível: pageTitle
[2026-01-29T10:30:47.789Z] [LoginPage] Preenchendo campo username com: ***
[2026-01-29T10:30:48.012Z] [LoginPage] Clicando em: botão de login
[2026-01-29T10:30:49.345Z] [LoginPage] Aguardando carregamento completar...
```

---

## 🚀 Padrões de Extensão

### Criar uma nova Page:

```typescript
import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  private readonly welcomeMessage: Locator;
  private readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeMessage = page.getByText(/welcome/i);
    this.logoutButton = page.getByRole('button', { name: /logout/i });
  }

  async navigateToDashboard(): Promise<void> {
    await this.goto('/dashboard');
    await this.waitForElement(this.welcomeMessage);
  }

  async logout(): Promise<void> {
    await this.click(this.logoutButton);
  }

  async verifyWelcomeMessage(username: string): Promise<void> {
    await this.expectToContainText(
      this.welcomeMessage,
      `Welcome, ${username}`
    );
  }
}
```

---

## ✅ Checklist de Boas Práticas

- [ ] Herdar de `BasePage` para compartilhar métodos comuns
- [ ] Usar `Locator` ao invés de seletores strings
- [ ] Manter locators como `private readonly`
- [ ] Nomear métodos de validação com prefixo `verify`
- [ ] Adicionar JSDoc para cada método público
- [ ] Usar tipagem forte em todos os parâmetros
- [ ] Incluir logging descritivo de ações
- [ ] Usar `getByRole` como primeira opção
- [ ] Separar assertions da page vs teste
- [ ] Fazer testes com dados realistas

---

## 🔧 Integração com Fixtures

```typescript
// fixtures/auth.fixture.ts
import { test as baseTest } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';

export const test = baseTest.extend({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  }
});

// Usage no teste:
test('should login', async ({ loginPage }) => {
  await loginPage.navigateToLogin();
  await loginPage.login('user@example.com', 'password123');
});
```

---

## 📚 Referências

- [Playwright Locators](https://playwright.dev/docs/locators)
- [Best Practices](https://playwright.dev/docs/pom)
- [Assertions](https://playwright.dev/docs/test-assertions)
