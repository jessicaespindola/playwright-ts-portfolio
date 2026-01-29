import { test, expect } from '@fixtures/pages.fixture';

/**
 * ====== EXEMPLOS AVANÇADOS DE TESTES COM POM ======
 * 
 * Demonstra padrões e boas práticas para testes robustos
 */

test.describe('Login Flow - Exemplos Avançados', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigateToLogin();
  });

  /**
   * EXEMPLO 1: Teste com pré-condição e asserção
   * Padrão AAA (Arrange-Act-Assert)
   */
  test('login flow with valid credentials', async ({ loginPage, page }) => {
    // ARRANGE
    const testEmail = 'user@example.com';
    const testPassword = 'password123';
    await loginPage.verifyPageLoaded();

    // ACT
    await loginPage.login(testEmail, testPassword);

    // ASSERT
    // - Assertions da page (validam estado)
    await loginPage.verifyNoErrorMessage();
    // - Assertions do teste (validam negócio)
    await expect(page).toHaveURL(/dashboard/);
  });

  /**
   * EXEMPLO 2: Teste parametrizado com múltiplos cenários
   * Reutiliza código para diferentes casos
   */
  test('should show error for invalid login attempts', async ({ loginPage }) => {
    const invalidCredentials = [
      { email: 'invalid@example.com', password: 'wrong', error: 'Invalid credentials' },
      { email: '', password: 'password', error: 'Email is required' },
      { email: 'user@example.com', password: '', error: 'Password is required' }
    ];

    for (const { email, password, error } of invalidCredentials) {
      // Reset página entre iterações
      await loginPage.navigateToLogin();

      // Act
      if (email) await loginPage.fillUsername(email);
      if (password) await loginPage.fillPassword(password);
      await loginPage.clickLoginButton();

      // Assert
      await loginPage.verifyErrorMessageDisplayed(error);

      // Cleanup
      await loginPage.clearUsername();
      await loginPage.clearPassword();
    }
  });

  /**
   * EXEMPLO 3: Teste com condições assíncronas
   * Aguarda condições antes de assertions
   */
  test('should wait for async operations', async ({ loginPage, page }) => {
    // Act - Esta ação pode desencadear requisições assíncronas
    await loginPage.login('user@example.com', 'password123');

    // Assert - Aguarda condição assíncrona
    await loginPage.waitForCondition(
      async () => {
        const url = page.url();
        return url.includes('dashboard');
      },
      5000,
      'redirecionamento para dashboard'
    );
  });

  /**
   * EXEMPLO 4: Teste com fluxo alternativo
   * Demonstra reutilização de métodos granulares
   */
  test('should complete login step by step', async ({ loginPage }) => {
    // Act - Passo a passo para mais controle
    await loginPage.fillUsername('user@example.com');
    await loginPage.verifyUsernameValue('user@example.com');

    await loginPage.fillPassword('password123');
    await loginPage.setRememberMe(true);

    // Assert - Validar estado antes de enviar
    await loginPage.verifyLoginButtonIsEnabled();
    await loginPage.verifyNoErrorMessage();

    // Continuar com login
    await loginPage.clickLoginButton();
    await loginPage.waitForLoadingComplete();
  });

  /**
   * EXEMPLO 5: Teste que valida recuperação de erro
   * Fluxo de correção após falha
   */
  test('should recover from login error', async ({ loginPage }) => {
    // Act - Tentativa 1: Erro
    await loginPage.login('wrong@example.com', 'wrongpassword');
    await loginPage.verifyErrorMessageDisplayed('Invalid credentials');

    // Act - Tentativa 2: Correção
    await loginPage.clearUsername();
    await loginPage.clearPassword();
    await loginPage.fillUsername('user@example.com');
    await loginPage.fillPassword('password123');
    await loginPage.clickLoginButton();

    // Assert
    await loginPage.verifyNoErrorMessage();
  });
});

/**
 * EXEMPLO 6: Teste de fluxo completo (End-to-End)
 * Navega entre múltiplas páginas
 */
test.describe('Complete User Flow', () => {
  test('complete login and logout flow', async ({ page }) => {
    // SETUP
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    // ACT 1: Login
    await loginPage.navigateToLogin();
    await loginPage.login('user@example.com', 'password123');

    // ASSERT 1: Está no dashboard
    await expect(page).toHaveURL(/dashboard/);

    // ACT 2: Navegar e validar estado
    await dashboardPage.verifyWelcomeMessage('user@example.com');
    const welcomeMsg = await dashboardPage.getWelcomeMessage();
    expect(welcomeMsg).toContain('Welcome');

    // ACT 3: Logout
    await dashboardPage.logout();

    // ASSERT 2: Retornou ao login
    await expect(page).toHaveURL(/login/);
  });
});

/**
 * EXEMPLO 7: Teste com recuperação de senha
 * Fluxo alternativo
 */
test.describe('Password Recovery', () => {
  test('should recover password via email', async ({ page }) => {
    // SETUP
    const loginPage = new LoginPage(page);
    const forgotPage = new ForgotPasswordPage(page);

    // ACT
    await loginPage.navigateToLogin();
    await loginPage.clickForgotPassword();
    await forgotPage.requestPasswordReset('user@example.com');

    // ASSERT
    await forgotPage.verifyResetEmailSent();
  });

  test('should show error for nonexistent email', async ({ page }) => {
    const forgotPage = new ForgotPasswordPage(page);

    // Act
    await forgotPage.navigateToForgotPassword();
    await forgotPage.requestPasswordReset('nonexistent@example.com');

    // Assert
    await forgotPage.verifyErrorMessage('Email not found');
  });
});

/**
 * ====== PADRÕES AVANÇADOS ======
 */

/**
 * PADRÃO 1: Factory Function para dados de teste
 * Centraliza geração de dados reutilizáveis
 */
function createTestUser(override?: Partial<TestUser>): TestUser {
  const defaults: TestUser = {
    email: 'test@example.com',
    password: 'SecurePassword123!',
    rememberMe: false
  };

  return { ...defaults, ...override };
}

interface TestUser {
  email: string;
  password: string;
  rememberMe: boolean;
}

test('use test data factory', async ({ page }) => {
  const loginPage = new LoginPage(page);

  // Cria usuário com dados padrão
  const user = createTestUser();
  await loginPage.login(user.email, user.password, user.rememberMe);

  // Cria usuário com sobrescrita
  const premiumUser = createTestUser({ email: 'premium@example.com' });
  // ...
});

/**
 * PADRÃO 2: Helper para operações comuns
 * Reduz duplicação de código nos testes
 */
async function performLogin(
  loginPage: LoginPage,
  email: string,
  password: string
): Promise<void> {
  await loginPage.navigateToLogin();
  await loginPage.verifyPageLoaded();
  await loginPage.login(email, password);
}

test('use login helper', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await performLogin(loginPage, 'user@example.com', 'password123');

  // Agora pode focar na lógica específica do teste
  // sem se preocupar com setup comum
});

/**
 * PADRÃO 3: Antes/Depois para limpeza (Fixtures implícitas)
 */
test.describe('With cleanup', () => {
  test.afterEach(async ({ page }) => {
    // Limpeza: logout, reset de dados, etc.
    const dashboardPage = new DashboardPage(page);
    if (page.url().includes('dashboard')) {
      await dashboardPage.logout();
    }
  });

  test('sample test with automatic cleanup', async () => {
    // Teste aqui...
    // Cleanup automático após
  });
});

/**
 * ====== BOAS PRÁTICAS DEMONSTRADAS ======
 * 
 * ✓ Separação clara de Arrange-Act-Assert
 * ✓ Reutilização de métodos de página
 * ✓ Assertions em dois níveis (page + teste)
 * ✓ Padrões de teste parametrizado
 * ✓ Fluxos de usuário realistas
 * ✓ Factories e helpers para dados
 * ✓ Cleanup automático com afterEach
 * ✓ Descrições claras em test.describe e test()
 * ✓ Tipagem forte em todas as funções
 */
