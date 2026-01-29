## 🚀 Page Object Model - Guia Rápido de Referência

### ✅ Estrutura Criada

```
src/pages/
├── BasePage.ts          # Classe base com métodos comuns
├── LoginPage.ts         # Exemplo de page object herdando de BasePage
└── ExamplePages.ts      # Exemplos adicionais (Dashboard, ForgotPassword, Modal)

tests/
├── login.spec.ts        # Testes da LoginPage com exemplos básicos
└── advanced-examples.spec.ts  # Padrões avançados e exemplos complexos

docs/
└── POM_ARCHITECTURE.md  # Documentação completa da arquitetura
```

---

## 📦 O que foi Implementado

### 1️⃣ **BasePage** - Métodos Comuns
- ✅ Navegação: `goto()`, `waitForURL()`
- ✅ Waiters: `waitForElement()`, `waitForCondition()`, `waitForLoadingComplete()`
- ✅ Interações: `click()`, `fill()`, `clear()`, `type()`
- ✅ Leitura: `getText()`, `getAttribute()`, `isVisible()`, `isEnabled()`
- ✅ **Assertions**: `expectToBeVisible()`, `expectToContainText()`, `expectToBeAtURL()`, etc.
- ✅ Utilitários: `takeScreenshot()`, logging automático

### 2️⃣ **LoginPage** - Exemplo Prático
- ✅ Herança de BasePage
- ✅ Locators modernos (getByRole, getByLabel, getByTestId)
- ✅ Métodos granulares: `fillUsername()`, `fillPassword()`, `clickLoginButton()`
- ✅ Fluxo completo: `login(username, password, rememberMe)`
- ✅ Assertions específicas: `verifyPageLoaded()`, `verifyErrorMessageDisplayed()`, etc.

### 3️⃣ **Exemplos Adicionais**
- ✅ DashboardPage - Fluxo pós-login
- ✅ ForgotPasswordPage - Fluxo alternativo
- ✅ ModalDialog - Componente reutilizável

---

## 💻 Usando na Prática

### **Exemplo Básico**
```typescript
import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';

test('login successfully', async ({ page }) => {
  const loginPage = new LoginPage(page);
  
  // Navega e valida carregamento
  await loginPage.navigateToLogin();
  
  // Realiza login
  await loginPage.login('user@example.com', 'password123');
  
  // Valida resultado
  await expect(page).toHaveURL(/dashboard/);
});
```

### **Exemplo com Pré-condições**
```typescript
test('show error on invalid login', async ({ page }) => {
  const loginPage = new LoginPage(page);
  
  // ARRANGE
  await loginPage.navigateToLogin();
  await loginPage.verifyPageLoaded();
  
  // ACT
  await loginPage.login('wrong@example.com', 'wrongpassword');
  
  // ASSERT (usando método da page)
  await loginPage.verifyErrorMessageDisplayed('Invalid credentials');
});
```

### **Exemplo com Passos Individuais**
```typescript
test('fill and submit login step by step', async ({ page }) => {
  const loginPage = new LoginPage(page);
  
  await loginPage.navigateToLogin();
  await loginPage.fillUsername('user@example.com');
  await loginPage.fillPassword('password123');
  await loginPage.setRememberMe(true);
  await loginPage.clickLoginButton();
});
```

---

## 🎯 Estratégia de Assertions

### **Na Page (verifyXXX)** - Para reutilização
```typescript
// ✅ Melhor: Método reutilizável na page
async verifyErrorMessageDisplayed(expectedText: string): Promise<void> {
  await this.expectToBeVisible(this.errorMessage);
  await this.expectToContainText(this.errorMessage, expectedText);
}

// Uso
await loginPage.verifyErrorMessageDisplayed('Invalid credentials');
```

### **No Teste (expect)** - Para resultado final
```typescript
// ✅ Melhor: Assertion de negócio no teste
await expect(page).toHaveURL(/dashboard/);
await expect(locator).toContainText('Welcome');
```

---

## 🔑 Locators Modernos - Prioridade

```typescript
// 1️⃣ MELHOR: Por acessibilidade e resiliência
page.getByRole('button', { name: /login/i })

// 2️⃣ Para inputs com labels
page.getByLabel(/email|username/i)

// 3️⃣ Para elementos sem semântica
page.locator('[data-testid="error-message"]')

// 4️⃣ Último recurso
page.getByPlaceholder('Search...')

// 5️⃣ EVITAR
page.locator('div.container > button:nth-of-type(2)')
```

---

## 🎨 Tipagem Forte - Benefícios

```typescript
// ❌ Erro detectado em tempo de compilação
await loginPage.login(12345, true);

// ✅ Correto
await loginPage.login('user@email.com', 'password123');

// ✅ Opcional com tipo default
async login(
  username: string,
  password: string,
  rememberMe: boolean = false  // Padrão: false
): Promise<void>
```

---

## 📝 Logging Automático

Cada ação é registrada automaticamente:

```
[2026-01-29T10:30:45.123Z] Navegando para: /login
[2026-01-29T10:30:46.456Z] Preenchendo campo username com: ***
[2026-01-29T10:30:47.789Z] Clicando em: botão de login
[2026-01-29T10:30:48.012Z] Aguardando carregamento completar...
```

---

## ✨ Padrões Implementados

### ✅ **Arrange-Act-Assert (AAA)**
```typescript
test('example', async ({ page }) => {
  // ARRANGE
  const loginPage = new LoginPage(page);
  await loginPage.navigateToLogin();
  
  // ACT
  await loginPage.login('user@example.com', 'password123');
  
  // ASSERT
  await expect(page).toHaveURL(/dashboard/);
});
```

### ✅ **Testes Parametrizados**
```typescript
const testCases = [
  { email: 'user1@example.com', password: 'pass1' },
  { email: 'user2@example.com', password: 'pass2' }
];

for (const { email, password } of testCases) {
  await loginPage.login(email, password);
  // validações...
}
```

### ✅ **Factory Functions**
```typescript
function createTestUser(override?: Partial<TestUser>): TestUser {
  return { email: 'test@example.com', password: 'pass123', ...override };
}
```

### ✅ **Fluxos End-to-End**
```typescript
const loginPage = new LoginPage(page);
const dashboardPage = new DashboardPage(page);

await loginPage.login('user@example.com', 'password123');
await dashboardPage.verifyWelcomeMessage('user@example.com');
await dashboardPage.logout();
```

---

## 🛠️ Métodos Principais da BasePage

### Navegação
```typescript
await basePage.goto('/login');                           // Navegar
await basePage.waitForURL(/dashboard/);                 // Aguardar URL
```

### Interações
```typescript
await basePage.click(locator, 'descrição');             // Clicar
await basePage.fill(locator, 'valor', 'descrição');     // Preencher
await basePage.clear(locator);                          // Limpar
await basePage.type(locator, 'texto');                  // Digitar
await basePage.clickButton('Login');                    // Botão por name
```

### Leitura
```typescript
await basePage.getText(locator);                        // Obter texto
await basePage.getAttribute(locator, 'class');          // Obter atributo
await basePage.isVisible(locator);                      // É visível?
await basePage.isEnabled(locator);                      // É habilitado?
```

### Waiters
```typescript
await basePage.waitForElement(locator, 5000);           // Aguardar elemento
await basePage.waitForLoadingComplete();                // Aguardar loader
await basePage.waitForCondition(async () => {...});     // Condição custom
```

### Assertions
```typescript
await basePage.expectToBeVisible(locator);              // Visível
await basePage.expectToBeEnabled(locator);              // Habilitado
await basePage.expectToBeDisabled(locator);             // Desabilitado
await basePage.expectToContainText(locator, 'text');    // Contém texto
await basePage.expectToHaveAttribute(locator, 'attr', 'value');  // Atributo
await basePage.expectToBeAtURL(/dashboard/);            // URL
```

---

## 📚 Arquivos Principais

| Arquivo | Descrição |
|---------|-----------|
| [src/pages/BasePage.ts](src/pages/BasePage.ts) | Classe base com métodos comuns |
| [src/pages/LoginPage.ts](src/pages/LoginPage.ts) | Exemplo de page object |
| [src/pages/ExamplePages.ts](src/pages/ExamplePages.ts) | Dashboard, ForgotPassword, Modal |
| [tests/login.spec.ts](tests/login.spec.ts) | Testes básicos |
| [tests/advanced-examples.spec.ts](tests/advanced-examples.spec.ts) | Padrões avançados |
| [docs/POM_ARCHITECTURE.md](docs/POM_ARCHITECTURE.md) | Documentação completa |

---

## ✅ Checklist para Novos Page Objects

- [ ] Herdar de `BasePage`
- [ ] Definir locators como `private readonly`
- [ ] Usar `getByRole` como primeira opção
- [ ] Criar método `navigateTo()` para a página
- [ ] Criar métodos `verify*()` para validações reutilizáveis
- [ ] Adicionar JSDoc em cada método público
- [ ] Usar tipagem forte (TypeScript)
- [ ] Testar tipagem com `npm run type-check`

---

## 🚀 Próximos Passos

1. **Criar Page Objects** para outras páginas seguindo o padrão
2. **Expandir assertions** conforme necessário
3. **Usar fixtures** para compartilhar page objects entre testes
4. **Implementar data builders** para dados de teste
5. **Adicionar mais waiters** para casos específicos

---

**Última atualização**: 29 de janeiro de 2026  
**Autor**: Page Object Model Implementation  
**Versão**: 1.0
