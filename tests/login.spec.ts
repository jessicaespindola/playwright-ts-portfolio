import { test, expect } from '@fixtures/pages.fixture';

/**
 * Suite de testes para LoginPage
 * 
 * Padrão de testes:
 * 1. Arrange - Preparar página e dados
 * 2. Act - Executar ação
 * 3. Assert - Validar resultado (pode usar assertions da page ou do teste)
 */

test.describe('Login Page', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigateToLogin();
  });

  test('should perform successful login', async ({ page }) => {
    // Arrange - Dados de teste
    const testUser = 'user@example.com';
    const testPassword = 'password123';

    // Act - Realiza login
    await loginPage.login(testUser, testPassword);

    // Assert - Validação de negócio (feita no teste, não na page)
    // A page valida estados internos, o teste valida resultados
    await expect(page).toHaveURL(/dashboard/);
  });

  test('should login with remember me option', async () => {
    // Act - Login com "Lembrar-me"
    await loginPage.login('user@example.com', 'password123', true);

    // Assert - Validar redirecionamento
    // Nota: A página pode ter um método para validar que "Lembrar-me" foi marcado
    await loginPage.expectToBeAtURL(/dashboard/);
  });

  test('should display error on invalid credentials', async () => {
    // Act - Tenta login com credenciais inválidas
    await loginPage.fillUsername('invalid@example.com');
    await loginPage.fillPassword('wrongpassword');
    await loginPage.clickLoginButton();

    // Assert - Validação de erro (usando método da page)
    await loginPage.verifyErrorMessageDisplayed('Invalid credentials');
  });

  test('should not submit with empty fields', async () => {
    // Assert - Verifica que botão começa desabilitado com campos vazios
    await loginPage.verifyLoginButtonIsDisabled();
  });

  test('should clear fields individually', async () => {
    // Act
    await loginPage.fillUsername('test@example.com');
    await loginPage.fillPassword('password123');
    await loginPage.clearUsername();
    await loginPage.clearPassword();

    // Assert
    await loginPage.verifyFieldsAreEmpty();
  });

  test('should remember username when option is checked', async () => {
    // Act
    await loginPage.fillUsername('user@example.com');
    await loginPage.setRememberMe(true);
    await loginPage.fillPassword('password123');
    await loginPage.clickLoginButton();

    // Assert - Em um cenário real, após logout teríamos:
    // await loginPage.verifyUsernameValue('user@example.com');
  });

  test('should navigate to forgot password page', async ({ page }) => {
    // Act
    await loginPage.clickForgotPassword();

    // Assert - Validação de navegação
    await expect(page).toHaveURL(/forgot-password/);
  });

  test('should validate page loaded correctly', async () => {
    // Esta assertion é feita automaticamente no beforeEach
    // Demonstra como fazer validação explícita se necessário
    await loginPage.verifyPageLoaded();
  });
});

/**
 * ====== ESTRATÉGIA DE ASSERTIONS ======
 * 
 * 1. ASSERTIONS NA PAGE (LoginPage.verifyXXX):
 *    - Validam estados/condições da página
 *    - Reutilizáveis em múltiplos testes
 *    - Incluem logging automático
 *    - Exemplos: verifyErrorMessage, verifyLoginButtonEnabled
 * 
 * 2. ASSERTIONS NO TESTE (expect):
 *    - Validam resultado final do fluxo de negócio
 *    - Específicas do caso de teste
 *    - Focam no resultado, não no estado interno
 *    - Exemplos: expect(page).toHaveURL(), expect(locator).toContainText()
 * 
 * BENEFÍCIOS:
 * ✓ Separação de concerns (page = UI state, test = business logic)
 * ✓ Métodos de page são reutilizáveis
 * ✓ Testes ficam mais limpos e legíveis
 * ✓ Fácil manutenção quando UI muda
 * ✓ Logging automático de ações e validações
 */