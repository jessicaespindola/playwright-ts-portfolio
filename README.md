# 🎭 Playwright + TypeScript — Portfólio de QA Automation

Um template **profissional e completo** para automação de testes com **Playwright + TypeScript**, implementando **Page Object Model (POM)**, com tipagem forte, logging automático e boas práticas.


**Objetivo**: Implementação completa de **Page Object Model** com métodos reutilizáveis, tipagem forte e assertions bem estruturadas.

**Pré-requisitos**
- Node.js >= 18
- npm ou Yarn
- Git

Resumo rápido de comandos para iniciar:

```bash
mkdir playwright-ts-portfolio
cd playwright-ts-portfolio
git init
npm init -y

1. Instalar dependências
Dependências de teste:
npm i -D @playwright/test playwright


TypeScript + tipos:
npm i -D typescript @types/node

ESLint + Airbnb TypeScript + Prettier (exemplo agrupado):
npm i -D eslint eslint-config-airbnb-typescript eslint-config-airbnb eslint-plugin-import @typescript-eslint/parser @typescript-eslint/eslint-plugin prettier eslint-config-prettier eslint-plugin-prettier

Utilitários opcionais (hooks de commit):
npm i -D husky lint-staged
npx husky install


Inicialize os browsers do Playwright:
npx playwright install

Estrutura de pastas recomendada (profissional, limpa)
raiz/
src/
pages/ (Page Objects — POM)
utils/ (helpers, wrappers)
fixtures/ (fixtures reutilizáveis para src)
tests/ (test files — Playwright procura aqui por padrão)
fixtures/ (fixtures específicas de teste)
data/ (dados de teste: json, csv, factories)
.github/workflows/ (CI)
playwright.config.ts
tsconfig.json
package.json
.eslintrc.cjs
.prettierrc
.gitignore
README.md


Dica: Separar src (implementação / POMs / helpers) de tests (cenários), facilita manutenção, reuso e leitura por recrutadores técnicos.

Boas práticas para robustez
Ative strict no tsconfig e rode npm run type-check no CI.
Use husky + lint-staged para rodar eslint --fix e prettier --write antes de commits.
Configure CI (GitHub Actions) com etapas: install, type-check, lint, test.
Armazene artifacts do Playwright e relatório HTML do teste no CI.
Valide secrets/URLs via .env e use validação (zod) quando apropriado.
Checklist antes de enviar ao portfólio
npm run type-check — sem erros
npm run lint — sem warnings importantes
npm test — testes estáveis
Relatório HTML do Playwright anexado ao CI