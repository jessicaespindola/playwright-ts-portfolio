import { Page, Locator, expect } from '@playwright/test';

/**
 * BasePage - Classe base para todas as pages
 * Contém métodos comuns: waiters, navigations, clicks, fills e logs
 * Utiliza Locators modernos do Playwright para melhor performance
 */
export abstract class BasePage {
  readonly page: Page;
  protected readonly baseURL: string;
  protected readonly logger: (message: string) => void;

  constructor(page: Page) {
    this.page = page;
    this.baseURL = '';
    this.logger = (msg: string) => console.log(`[${new Date().toISOString()}] ${msg}`);
  }

  /**
   * Navega para uma URL relativa
   * @param path - Caminho relativo (ex: '/login')
   */
  async goto(path: string): Promise<void> {
    this.logger(`Navegando para: ${path}`);
    await this.page.goto(path);
  }

  /**
   * Aguarda uma URL específica (útil para redirecionamentos)
   * @param urlPattern - Pattern da URL ou regex
   * @param timeout - Timeout em ms (padrão: 5000ms)
   */
  async waitForURL(urlPattern: string | RegExp, timeout: number = 5000): Promise<void> {
    this.logger(`Aguardando URL: ${urlPattern}`);
    await this.page.waitForURL(urlPattern, { timeout });
  }

  /**
   * Aguarda um elemento estar visível
   * @param locator - Locator do elemento
   * @param timeout - Timeout em ms
   */
  async waitForElement(locator: Locator, timeout: number = 5000): Promise<void> {
    this.logger(`Aguardando elemento visível: ${locator}`);
    await locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Clica em um elemento com logging
   * @param locator - Locator do elemento
   * @param description - Descrição para logs
   */
  async click(locator: Locator, description?: string): Promise<void> {
    this.logger(`Clicando em: ${description || locator}`);
    await locator.click();
  }

  /**
   * Preenche um input com valor e logging
   * @param locator - Locator do input
   * @param value - Valor a preencher
   * @param description - Descrição para logs
   */
  async fill(locator: Locator, value: string, description?: string): Promise<void> {
    this.logger(`Preenchendo campo ${description || locator} com: ***`);
    await locator.fill(value);
  }

  /**
   * Limpa um campo de input
   * @param locator - Locator do input
   */
  async clear(locator: Locator): Promise<void> {
    this.logger(`Limpando campo: ${locator}`);
    await locator.clear();
  }

  /**
   * Digita texto (útil para inputs que requerem digitação lenta)
   * @param locator - Locator do input
   * @param text - Texto a digitar
   */
  async type(locator: Locator, text: string): Promise<void> {
    this.logger(`Digitando: ${text}`);
    await locator.type(text);
  }

  /**
   * Obtém o texto de um elemento
   * @param locator - Locator do elemento
   */
  async getText(locator: Locator): Promise<string> {
    const text = await locator.textContent();
    this.logger(`Texto obtido: ${text}`);
    return text || '';
  }

  /**
   * Obtém o valor de um atributo
   * @param locator - Locator do elemento
   * @param attribute - Nome do atributo
   */
  async getAttribute(locator: Locator, attribute: string): Promise<string | null> {
    return locator.getAttribute(attribute);
  }

  /**
   * Verifica se um elemento está visível
   * @param locator - Locator do elemento
   */
  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  /**
   * Verifica se um elemento está habilitado
   * @param locator - Locator do elemento
   */
  async isEnabled(locator: Locator): Promise<boolean> {
    return locator.isEnabled();
  }

  /**
   * Aguarda e clica em um botão específico
   * @param buttonText - Texto do botão
   * @param timeout - Timeout em ms
   */
  async clickButton(buttonText: string, timeout: number = 5000): Promise<void> {
    const button = this.page.getByRole('button', { name: buttonText });
    this.logger(`Aguardando e clicando botão: ${buttonText}`);
    await button.waitFor({ state: 'visible', timeout });
    await button.click();
  }

  /**
   * Aguarda por um navegador estar em uma condição específica
   * @param condition - Função que retorna promise<boolean>
   * @param timeout - Timeout em ms
   * @param description - Descrição da condição
   */
  async waitForCondition(
    condition: () => Promise<boolean>,
    timeout: number = 5000,
    description: string = 'condição'
  ): Promise<void> {
    this.logger(`Aguardando ${description}`);
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      if (await condition()) {
        return;
      }
      await this.page.waitForTimeout(100);
    }
    throw new Error(`Timeout aguardando ${description}`);
  }

  /**
   * ====== ASSERTIONS - ESTRATÉGIA DE SEPARAÇÃO ======
   * As assertions podem ser:
   * 1. Na Page (como aqui) - Para validações frequentes de estado da página
   * 2. No Test - Para assertions de negócio/resultado final
   * 
   * Boas práticas:
   * - Use assertions na Page para validar pré-condições e estados internos
   * - Use assertions no Test para validar o resultado final do fluxo
   * - Mantenha métodos assertions descritivos e reutilizáveis
   */

  /**
   * Valida que um elemento contém um texto específico
   * @param locator - Locator do elemento
   * @param text - Texto esperado
   * @param description - Descrição da assertion
   */
  async expectToContainText(
    locator: Locator,
    text: string,
    description?: string
  ): Promise<void> {
    this.logger(`Validando que ${description || locator} contém: ${text}`);
    await expect(locator).toContainText(text);
  }

  /**
   * Valida que um elemento tem um atributo com valor específico
   * @param locator - Locator do elemento
   * @param attribute - Nome do atributo
   * @param value - Valor esperado
   */
  async expectToHaveAttribute(
    locator: Locator,
    attribute: string,
    value: string | RegExp
  ): Promise<void> {
    this.logger(`Validando atributo ${attribute} = ${value}`);
    await expect(locator).toHaveAttribute(attribute, value);
  }

  /**
   * Valida que a página está em uma URL específica
   * @param urlPattern - Pattern da URL ou regex
   */
  async expectToBeAtURL(urlPattern: string | RegExp): Promise<void> {
    this.logger(`Validando URL: ${urlPattern}`);
    await expect(this.page).toHaveURL(urlPattern);
  }

  /**
   * Valida que um elemento está visível
   * @param locator - Locator do elemento
   * @param description - Descrição da assertion
   */
  async expectToBeVisible(locator: Locator, description?: string): Promise<void> {
    this.logger(`Validando visibilidade de: ${description || locator}`);
    await expect(locator).toBeVisible();
  }

  /**
   * Valida que um elemento está habilitado
   * @param locator - Locator do elemento
   * @param description - Descrição da assertion
   */
  async expectToBeEnabled(locator: Locator, description?: string): Promise<void> {
    this.logger(`Validando habilitação de: ${description || locator}`);
    await expect(locator).toBeEnabled();
  }

  /**
   * Valida que um elemento está desabilitado
   * @param locator - Locator do elemento
   */
  async expectToBeDisabled(locator: Locator): Promise<void> {
    this.logger(`Validando desabilitação de: ${locator}`);
    await expect(locator).toBeDisabled();
  }

  /**
   * Aguarda o carregamento de um elemento específico (útil após ações assíncronas)
   * @param selector - Seletor do elemento a aguardar
   */
  async waitForLoadingComplete(selector: string = '[data-testid="loader"]'): Promise<void> {
    this.logger('Aguardando carregamento completar...');
    const loader = this.page.locator(selector);
    
    // Aguarda o loader aparecer
    if (await loader.isVisible().catch(() => false)) {
      await loader.waitFor({ state: 'hidden', timeout: 10000 });
    }
  }

  /**
   * Faz screenshot da página com timestamp
   * @param name - Nome do screenshot
   */
  async takeScreenshot(name: string): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${name}-${timestamp}.png`;
    this.logger(`Screenshot salvo: ${filename}`);
    await this.page.screenshot({ path: `./screenshots/${filename}` });
  }

  /**
   * Retorna a página para reuso em casos especiais
   */
  getPage(): Page {
    return this.page;
  }
}
