# 📋 Checklist - Implementar Page Objects na Sua Automação

## 🎯 Objetivo
Converter testes antigos (sem POM) para a arquitetura Page Object Model implementada.

---

## ✅ Fase 1: Preparação

- [ ] Revisar a documentação em `POM_ARCHITECTURE.md`
- [ ] Entender a hierarquia BasePage → LoginPage
- [ ] Rodar `npm install` para garantir dependências
- [ ] Executar `npm test -- tests/login.spec.ts` para validar
- [ ] Examinar arquivos de exemplo:
  - [src/pages/BasePage.ts](src/pages/BasePage.ts)
  - [src/pages/LoginPage.ts](src/pages/LoginPage.ts)
  - [src/pages/ExamplePages.ts](src/pages/ExamplePages.ts)

---

## ✅ Fase 2: Analisar Testes Existentes

Para cada arquivo de teste `tests/*.spec.ts`:

- [ ] Listar todas as páginas/componentes acessados
- [ ] Identificar padrões de interação repetidos
- [ ] Mapear seletores CSS/XPath
- [ ] Documentar fluxos de usuário

**Exemplo:**
```
Teste: login.spec.ts
├── Páginas: LoginPage
├── Seletores:
│   ├── input[name="username"]
│   ├── input[name="password"]
│   └── button[type="submit"]
├── Fluxos:
│   ├── Login bem-sucedido
│   ├── Login com erro
│   └── Logout
└── Patterns reutilizáveis:
    ├── Preencher username
    ├── Preencher password
    └── Clicar login
```

---

## ✅ Fase 3: Criar Page Objects para Cada Página

Para cada página mapeada:

### Exemplo: Criando uma Página Pessoal

```
PASSO 1: Criar arquivo
  📄 src/pages/ProfilePage.ts

PASSO 2: Heredar de BasePage
  export class ProfilePage extends BasePage {
    constructor(page: Page) {
      super(page);
    }
  }

PASSO 3: Definir Locators (private readonly)
  private readonly nameInput: Locator;
  private readonly emailInput: Locator;
  private readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.getByLabel(/name/i);
    this.emailInput = page.getByLabel(/email/i);
    this.saveButton = page.getByRole('button', { name: /save/i });
  }

PASSO 4: Implementar métodos de navegação
  async navigateToProfile(): Promise<void> {
    await this.goto('/profile');
    await this.waitForElement(this.nameInput);
  }

PASSO 5: Implementar métodos de ação
  async updateProfile(name: string, email: string): Promise<void> {
    await this.fill(this.nameInput, name);
    await this.fill(this.emailInput, email);
    await this.click(this.saveButton);
  }

PASSO 6: Implementar métodos de validação
  async verifyProfileLoaded(): Promise<void> {
    await this.expectToBeVisible(this.nameInput);
  }

  async verifyProfileUpdated(name: string): Promise<void> {
    await this.expectToContainText(this.nameInput, name);
  }
```

---

## ✅ Fase 4: Migrar Testes Antigos

### Antes (SEM POM)
```typescript
test('update profile', async ({ page }) => {
  await page.goto('/profile');
  await page.fill('input[id="name"]', 'John Doe');
  await page.fill('input[id="email"]', 'john@example.com');
  await page.click('button:has-text("Save")');
  
  await expect(page.getByText('Success')).toBeVisible();
});
```

### Depois (COM POM)
```typescript
test('update profile', async ({ page }) => {
  const profilePage = new ProfilePage(page);
  
  // ARRANGE
  await profilePage.navigateToProfile();
  await profilePage.verifyProfileLoaded();
  
  // ACT
  await profilePage.updateProfile('John Doe', 'john@example.com');
  
  // ASSERT
  await profilePage.verifyProfileUpdated('John Doe');
});
```

---

## ✅ Fase 5: Implementar Fixtures (Opcional)

Para compartilhar Page Objects entre testes:

```typescript
// fixtures/pages.fixture.ts
import { test as baseTest } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { DashboardPage } from '../src/pages/DashboardPage';

export const test = baseTest.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  }
});

// Uso
test('login flow', async ({ loginPage, dashboardPage }) => {
  await loginPage.navigateToLogin();
  await loginPage.login('user@test.com', 'password123');
  await dashboardPage.verifyWelcomeMessage('user@test.com');
});
```

---

## ✅ Checklist de Implementação de Page Object

Para cada novo Page Object criado:

- [ ] **Arquivo criado** em `src/pages/PageName.ts`
- [ ] **Herança** de BasePage
  ```typescript
  export class PageName extends BasePage { }
  ```

- [ ] **Locators definidos** como `private readonly`
  ```typescript
  private readonly elementName: Locator;
  ```

- [ ] **Locators inicializados** no construtor
  ```typescript
  constructor(page: Page) {
    super(page);
    this.elementName = page.getByRole('button', { name: /name/i });
  }
  ```

- [ ] **Método navigate criado**
  ```typescript
  async navigateTo(): Promise<void> {
    await this.goto('/page-url');
    await this.verifyPageLoaded();
  }
  ```

- [ ] **Método verify criado**
  ```typescript
  async verifyPageLoaded(): Promise<void> {
    await this.waitForElement(this.mainElement);
  }
  ```

- [ ] **Métodos de ação criados** (granulares)
  ```typescript
  async fillField(value: string): Promise<void> {
    await this.fill(this.fieldLocator, value);
  }
  ```

- [ ] **Método de fluxo criado** (opcional)
  ```typescript
  async completeAction(param1: string): Promise<void> {
    await this.fillField(param1);
    await this.clickButton();
  }
  ```

- [ ] **JSDoc adicionado** em cada método
  ```typescript
  /**
   * Descrição do método
   * @param param - Descrição do parâmetro
   */
  ```

- [ ] **Typagem forte** em todos os parâmetros
  ```typescript
  async method(param: string, optional?: boolean): Promise<void>
  ```

- [ ] **Assertions de validação** criadas
  ```typescript
  async verifyState(): Promise<void> {
    await this.expectToBeVisible(this.element);
  }
  ```

- [ ] **Testes atualizados** para usar o novo Page Object
- [ ] **Testes executados** com `npm test -- tests/page.spec.ts`
- [ ] **Sem erros de TypeScript** com `npm run type-check`

---

## 📊 Status de Migração

Crie uma tabela para rastrear progresso:

| Página | Status | Page Object | Testes | Observações |
|--------|--------|------------|--------|------------|
| Login | ✅ Done | LoginPage.ts | login.spec.ts | Implementado |
| Dashboard | ⏳ In Progress | DashboardPage.ts | — | 50% |
| Profile | 📋 Planned | — | — | Próxima |
| Settings | 📋 Planned | — | — | Após Profile |

---

## 🔍 Validação Final

Antes de considerar a migração completa:

- [ ] **TypeScript compilation** `npm run type-check` ✅
- [ ] **Testes passando** `npm test` ✅
- [ ] **Sem erros de linting** `npm run lint` (se configurado)
- [ ] **Locators modernos** (getByRole prioritizado)
- [ ] **Logging automático** funcionando
- [ ] **Assertions nos dois níveis** (page + teste)
- [ ] **Documentação atualizada** em cada Page Object

---

## 🎓 Padrões de Ouro a Seguir

### ✅ Padrão 1: Métodos Granulares + Fluxo Completo

```typescript
// Granulares para flexibilidade
async fillUsername(username: string): Promise<void> { }
async fillPassword(password: string): Promise<void> { }
async clickLoginButton(): Promise<void> { }

// Fluxo completo para testes simples
async login(username: string, password: string): Promise<void> {
  await this.fillUsername(username);
  await this.fillPassword(password);
  await this.clickLoginButton();
}
```

### ✅ Padrão 2: Assertions Reutilizáveis

```typescript
// Na page - reutilizável
async verifyErrorMessage(expectedText: string): Promise<void> {
  await this.expectToBeVisible(this.errorMessage);
  await this.expectToContainText(this.errorMessage, expectedText);
}

// No teste - específico
await expect(page).toHaveURL(/dashboard/);
```

### ✅ Padrão 3: Waiters Explícitos

```typescript
// Sempre aguardar antes de interagir
async navigateToPage(): Promise<void> {
  await this.goto('/page');
  await this.waitForElement(this.mainElement);
}
```

### ✅ Padrão 4: Locators Modernos

```typescript
// 1. getByRole
const button = page.getByRole('button', { name: /login/i });

// 2. getByLabel
const input = page.getByLabel(/email/i);

// 3. getByTestId (último recurso)
const message = page.locator('[data-testid="error"]');
```

---

## 🚀 Próximas Etapas Após Migração

1. **Data Builders** - Criar factories para dados de teste
2. **Fixtures Avançadas** - Compartilhar state entre testes
3. **Custom Commands** - Adicionar helpers reutilizáveis
4. **Visual Regression** - Integrar testes visuais
5. **Performance Testing** - Adicionar validações de performance

---

## 📞 Troubleshooting

| Problema | Solução |
|----------|---------|
| "Cannot find module" | Verificar import path e `tsconfig.json` |
| "Locator not visible" | Adicionar `waitForElement()` antes de usar |
| "Element is disabled" | Ajustar waiters ou condições |
| "TypeScript error" | Rodar `npm run type-check` para debug |
| "Teste flaky" | Adicionar `waitForLoadingComplete()` |

---

## 📚 Referência Rápida de Métodos

```typescript
// Navegação
await page.goto('/url');
await page.waitForURL(/pattern/);

// Interação
await locator.click();
await locator.fill('valor');
await locator.clear();
await locator.type('texto');

// Leitura
await locator.textContent();
await locator.getAttribute('attr');
await locator.isVisible();

// Assertion
await expect(locator).toBeVisible();
await expect(locator).toContainText('text');
await expect(page).toHaveURL(/pattern/);
```

---

**Boa sorte na migração! 🎉 Qualquer dúvida, consulte os arquivos de exemplo fornecidos.**
