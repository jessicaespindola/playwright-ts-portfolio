import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * DashboardPage - Exemplo adicional de Page Object
 * Demonstra padrões avançados de POM
 */
export class DashboardPage extends BasePage {
  // Locators
  private readonly userGreeting: Locator;
  private readonly logoutButton: Locator;
  private readonly profileDropdown: Locator;
  private readonly settingsLink: Locator;
  private readonly welcomeMessage: Locator;

  constructor(page: Page) {
    super(page);
    
    this.userGreeting = page.getByText(/welcome/i);
    this.logoutButton = page.getByRole('button', { name: /logout|sign out/i });
    this.profileDropdown = page.getByRole('button', { name: /profile|account/i });
    this.settingsLink = page.getByRole('link', { name: /settings/i });
    this.welcomeMessage = page.getByRole('heading', { level: 1 });
  }

  /**
   * Navega para dashboard e valida carregamento
   */
  async navigateToDashboard(): Promise<void> {
    await this.goto('/dashboard');
    await this.verifyDashboardLoaded();
  }

  /**
   * Valida que o dashboard foi carregado corretamente
   */
  async verifyDashboardLoaded(): Promise<void> {
    this.logger('Verificando carregamento do dashboard...');
    await this.waitForElement(this.welcomeMessage, 5000);
    await this.expectToBeVisible(this.logoutButton, 'botão de logout');
  }

  /**
   * Realiza logout
   */
  async logout(): Promise<void> {
    await this.click(this.logoutButton, 'botão de logout');
    await this.waitForURL(/login/);
  }

  /**
   * Abre o menu de perfil
   */
  async openProfileMenu(): Promise<void> {
    await this.click(this.profileDropdown, 'menu de perfil');
  }

  /**
   * Acessa página de settings
   */
  async goToSettings(): Promise<void> {
    await this.openProfileMenu();
    await this.click(this.settingsLink, 'link de settings');
    await this.waitForURL(/settings/);
  }

  /**
   * Obtém a mensagem de boas-vindas
   */
  async getWelcomeMessage(): Promise<string> {
    return this.getText(this.welcomeMessage);
  }

  /**
   * Valida mensagem de boas-vindas
   */
  async verifyWelcomeMessage(username: string): Promise<void> {
    await this.expectToContainText(
      this.userGreeting,
      username,
      `mensagem de boas-vindas para ${username}`
    );
  }
}

/**
 * ForgotPasswordPage - Exemplo de formulário de recuperação de senha
 * Demonstra handling de inputs dinâmicos
 */
export class ForgotPasswordPage extends BasePage {
  private readonly emailInput: Locator;
  private readonly submitButton: Locator;
  private readonly successMessage: Locator;
  private readonly errorMessage: Locator;
  private readonly backToLoginLink: Locator;

  constructor(page: Page) {
    super(page);
    
    this.emailInput = page.getByLabel(/email|username/i);
    this.submitButton = page.getByRole('button', { name: /send|submit|recover/i });
    this.successMessage = page.locator('[data-testid="success-message"]');
    this.errorMessage = page.locator('[data-testid="error-message"]');
    this.backToLoginLink = page.getByRole('link', { name: /back.*login/i });
  }

  /**
   * Navega para página de recuperação de senha
   */
  async navigateToForgotPassword(): Promise<void> {
    await this.goto('/forgot-password');
    await this.waitForElement(this.emailInput);
  }

  /**
   * Solicita recuperação de senha
   * @param email - Email para recuperação
   */
  async requestPasswordReset(email: string): Promise<void> {
    this.logger(`Solicitando reset de senha para: ${email}`);
    await this.fill(this.emailInput, email, 'email');
    await this.click(this.submitButton, 'botão de envio');
    await this.waitForLoadingComplete();
  }

  /**
   * Valida que email foi enviado com sucesso
   */
  async verifyResetEmailSent(): Promise<void> {
    await this.expectToBeVisible(
      this.successMessage,
      'mensagem de sucesso'
    );
    await this.expectToContainText(
      this.successMessage,
      'check your email',
      'confirmação de email'
    );
  }

  /**
   * Valida erro ao solicitar reset
   */
  async verifyErrorMessage(expectedError: string): Promise<void> {
    await this.expectToBeVisible(this.errorMessage, 'mensagem de erro');
    await this.expectToContainText(
      this.errorMessage,
      expectedError,
      'erro esperado'
    );
  }

  /**
   * Retorna para login
   */
  async backToLogin(): Promise<void> {
    await this.click(this.backToLoginLink, 'link de volta ao login');
    await this.waitForURL(/login/);
  }
}

/**
 * ModalDialog - Exemplo de componente reutilizável (não é uma página)
 * Pode ser usado em múltiplas páginas
 */
export class ModalDialog {
  constructor(private readonly page: Page) {}

  /**
   * Aguarda modal estar visível
   */
  async waitForModal(title: string, timeout: number = 5000): Promise<void> {
    const modalTitle = this.page.getByRole('heading', { name: title });
    await modalTitle.waitFor({ state: 'visible', timeout });
  }

  /**
   * Clica em botão dentro do modal
   */
  async clickButton(buttonName: string): Promise<void> {
    const button = this.page.getByRole('button', { name: buttonName });
    await button.click();
  }

  /**
   * Fecha modal clicando em X ou Cancel
   */
  async close(): Promise<void> {
    const closeButton = this.page.getByRole('button', { name: /close|cancel|×/i });
    if (await closeButton.isVisible().catch(() => false)) {
      await closeButton.click();
    }
  }

  /**
   * Obtém texto do modal
   */
  async getModalText(): Promise<string> {
    const modal = this.page.locator('[role="dialog"]');
    const text = await modal.textContent();
    return text ?? '';
  }
}
