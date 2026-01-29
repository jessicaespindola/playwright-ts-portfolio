import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * LoginPage - Exemplo de Page Object que herda de BasePage
 * 
 * Padrão utilizado:
 * - Herança de BasePage para compartilhar métodos comuns
 * - Locators privados (readonly) para encapsulamento
 * - Métodos específicos da página que realizam ações com logging automático
 * - Tipagem forte em todos os parâmetros e retornos
 * 
 * Assertions:
 * - Métodos de validação de estado (verify*) para pré-condições
 * - Assertions no teste para validações de negócio
 */
export class LoginPage extends BasePage {
  // Locators - Definidos como private readonly para encapsulamento
  // Utiliza modernos seletores do Playwright (getByRole, getByLabel, getByTestId)
  
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly submitButton: Locator;
  private readonly errorMessage: Locator;
  private readonly rememberMeCheckbox: Locator;
  private readonly forgotPasswordLink: Locator;
  private readonly pageTitle: Locator;

  constructor(page: Page) {
    super(page);
    
    // Inicializa locators com seletores modernos
    // Ordem de preferência: getByRole > getByLabel > getByTestId > getByPlaceholder > CSS/XPath
    this.usernameInput = page.getByLabel(/username|email/i);
    this.passwordInput = page.getByLabel(/password/i);
    this.submitButton = page.getByRole('button', { name: /login|sign in|entrar/i });
    this.errorMessage = page.locator('[data-testid="error-message"]');
    this.rememberMeCheckbox = page.getByLabel(/remember me/i);
    this.forgotPasswordLink = page.getByRole('link', { name: /forgot.*password/i });
    this.pageTitle = page.getByRole('heading', { name: /login|sign in/i });
  }

  /**
   * Navega para a página de login
   */
  async navigateToLogin(): Promise<void> {
    await this.goto('/login');
    await this.verifyPageLoaded();
  }

  /**
   * Valida que a página de login foi carregada corretamente
   * Exemplo de assertion de pré-condição
   */
  async verifyPageLoaded(): Promise<void> {
    this.logger('Verificando carregamento da página de login...');
    await this.waitForElement(this.pageTitle, 5000);
    await this.expectToBeVisible(this.usernameInput, 'campo de usuário');
    await this.expectToBeVisible(this.passwordInput, 'campo de senha');
    await this.expectToBeVisible(this.submitButton, 'botão de login');
  }

  /**
   * Realiza login com username e password
   * Método reutilizável com tipagem forte
   * 
   * @param username - Nome de usuário ou email
   * @param password - Senha
   * @param rememberMe - Se deve marcar "Lembrar-me" (padrão: false)
   */
  async login(
    username: string,
    password: string,
    rememberMe: boolean = false
  ): Promise<void> {
    this.logger('Iniciando fluxo de login...');
    
    await this.fill(this.usernameInput, username, 'username');
    await this.fill(this.passwordInput, password, 'password');

    if (rememberMe) {
      await this.click(this.rememberMeCheckbox, 'checkbox "Lembrar-me"');
    }

    await this.click(this.submitButton, 'botão de login');
    
    // Aguarda a página completar carregamento pós-login
    await this.waitForLoadingComplete();
  }

  /**
   * Preenche apenas o username
   * @param username - Nome de usuário ou email
   */
  async fillUsername(username: string): Promise<void> {
    await this.fill(this.usernameInput, username, 'username');
  }

  /**
   * Preenche apenas a senha
   * @param password - Senha
   */
  async fillPassword(password: string): Promise<void> {
    await this.fill(this.passwordInput, password, 'password');
  }

  /**
   * Limpa o campo de username
   */
  async clearUsername(): Promise<void> {
    await this.clear(this.usernameInput);
  }

  /**
   * Limpa o campo de password
   */
  async clearPassword(): Promise<void> {
    await this.clear(this.passwordInput);
  }

  /**
   * Clica no botão de login
   */
  async clickLoginButton(): Promise<void> {
    await this.click(this.submitButton, 'botão de login');
  }

  /**
   * Clica no link "Esqueceu a senha?"
   */
  async clickForgotPassword(): Promise<void> {
    await this.click(this.forgotPasswordLink, 'link de recuperação de senha');
  }

  /**
   * Marca ou desmarca o checkbox "Lembrar-me"
   * @param checked - true para marcar, false para desmarcar
   */
  async setRememberMe(checked: boolean): Promise<void> {
    const isChecked = await this.rememberMeCheckbox.isChecked().catch(() => false);
    
    if (checked !== isChecked) {
      await this.click(this.rememberMeCheckbox, 'checkbox "Lembrar-me"');
    }
  }

  /**
   * Obtém o texto da mensagem de erro
   * @returns Texto do erro ou string vazia
   */
  async getErrorMessage(): Promise<string> {
    return this.getText(this.errorMessage);
  }

  /**
   * ====== ASSERTIONS ESPECÍFICAS DA PAGE ======
   * Estas assertions validam o estado da página
   * São reutilizáveis em múltiplos testes
   */

  /**
   * Valida que o botão de login está habilitado
   */
  async verifyLoginButtonIsEnabled(): Promise<void> {
    await this.expectToBeEnabled(this.submitButton, 'botão de login');
  }

  /**
   * Valida que o botão de login está desabilitado
   */
  async verifyLoginButtonIsDisabled(): Promise<void> {
    await this.expectToBeDisabled(this.submitButton);
  }

  /**
   * Valida que uma mensagem de erro é exibida com um texto específico
   * @param expectedErrorText - Texto esperado no erro
   */
  async verifyErrorMessageDisplayed(expectedErrorText: string): Promise<void> {
    await this.expectToBeVisible(this.errorMessage, 'mensagem de erro');
    await this.expectToContainText(this.errorMessage, expectedErrorText, 'mensagem de erro');
  }

  /**
   * Valida que nenhuma mensagem de erro é exibida
   */
  async verifyNoErrorMessage(): Promise<void> {
    const isVisible = await this.errorMessage.isVisible().catch(() => false);
    if (isVisible) {
      throw new Error('Mensagem de erro encontrada quando não deveria estar visível');
    }
    this.logger('Confirmado: nenhuma mensagem de erro exibida');
  }

  /**
   * Valida que o campo de username tem um valor específico
   * @param expectedValue - Valor esperado
   */
  async verifyUsernameValue(expectedValue: string): Promise<void> {
    const value = await this.usernameInput.inputValue();
    if (value !== expectedValue) {
      throw new Error(`Username esperado "${expectedValue}", mas encontrou "${value}"`);
    }
    this.logger(`Username verificado: ${expectedValue}`);
  }

  /**
   * Valida que os campos estão vazios
   */
  async verifyFieldsAreEmpty(): Promise<void> {
    const usernameValue = await this.usernameInput.inputValue().catch(() => '');
    const passwordValue = await this.passwordInput.inputValue().catch(() => '');
    
    if (usernameValue || passwordValue) {
      throw new Error('Os campos de login não estão vazios como esperado');
    }
    this.logger('Confirmado: campos de login estão vazios');
  }

}

// Export padrão para compatibilidade com testes antigos
export default LoginPage;