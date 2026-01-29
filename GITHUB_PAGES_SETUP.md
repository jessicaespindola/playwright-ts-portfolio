# 🚀 GitHub Pages Deploy Guide

## 📍 Seu Repositório

- **Repository**: `jessicaespindola/playwright-ts-portfolio`
- **GitHub Pages URL**: `https://jessicaespindola.github.io/playwright-ts-portfolio`
- **Allure Reports**: `https://jessicaespindola.github.io/playwright-ts-portfolio/test-reports/main`

## ✅ Configuração GitHub Pages

### 1. Enable GitHub Pages

1. Vá para [GitHub Repository Settings](https://github.com/jessicaespindola/playwright-ts-portfolio/settings)
2. Navegue para **Pages** (à esquerda)
3. Configure:
   - **Source**: `Deploy from a branch`
   - **Branch**: `gh-pages`
   - **Folder**: `/ (root)`
4. Clique em **Save**

### 2. Workflow Automático

O arquivo `.github/workflows/playwright.yml` já está configurado para:

```yaml
# ✅ Publica automaticamente no branch gh-pages
- name: 📤 Deploy to GitHub Pages
  uses: peaceiris/actions-gh-pages@v3
  with:
    github_token: ${{ secrets.GITHUB_TOKEN }}
    publish_dir: ./allure-report
    destination_dir: test-reports/main  # cria /test-reports/main/
    keep_files: true
```

**URLs geradas automaticamente:**
- Main branch: `https://jessicaespindola.github.io/playwright-ts-portfolio/test-reports/main`
- Develop branch: `https://jessicaespindola.github.io/playwright-ts-portfolio/test-reports/develop`

## 🔄 Fluxo de Publicação

```
1. Você faz push para main/develop
          ↓
2. GitHub Actions executa workflow
          ↓
3. Testes rodam em 4 shards (paralelo)
          ↓
4. Allure Report é gerado (allure-results → allure-report)
          ↓
5. Report é enviado para branch gh-pages
          ↓
6. GitHub Pages publica automaticamente
          ↓
7. ✅ Disponível em https://jessicaespindola.github.io/playwright-ts-portfolio/test-reports/main
```

## 🧪 Testando a Publicação

### Opção 1: Fazer Push (Recomendado)

```bash
git add .
git commit -m "test: add scalability config"
git push origin main
```

Aguarde ~2-3 minutos:
- Workflow executa em Actions
- Report é publicado
- Acesse: https://jessicaespindola.github.io/playwright-ts-portfolio/test-reports/main

### Opção 2: Forçar Workflow Manualmente

1. Vá para [Actions](https://github.com/jessicaespindola/playwright-ts-portfolio/actions)
2. Selecione workflow **"🎭 Playwright Tests"**
3. Clique em **"Run workflow"** > **"Run workflow"**
4. Aguarde conclusão
5. Acesse a URL do report

## 📊 Acessar Relatórios

| Branch | URL |
|--------|-----|
| **main** | https://jessicaespindola.github.io/playwright-ts-portfolio/test-reports/main |
| **develop** | https://jessicaespindola.github.io/playwright-ts-portfolio/test-reports/develop |
| **Histórico** | https://jessicaespindola.github.io/playwright-ts-portfolio/test-reports/ |

## 🔍 Monitorando Publicação

### Ver status da publicação

1. Vá para [Actions](https://github.com/jessicaespindola/playwright-ts-portfolio/actions)
2. Clique na execução mais recente
3. Veja job **"🐙 Generate Allure Report"** → step **"📤 Deploy to GitHub Pages"**
4. Se passou ✅, report foi publicado

### Verificar branch gh-pages

```bash
# Clonar e verificar branch gh-pages
git clone --single-branch --branch gh-pages https://github.com/jessicaespindola/playwright-ts-portfolio.git gh-pages
cd gh-pages
ls -la test-reports/
```

## 🚨 Troubleshooting

### ❌ "Build failed" no workflow

```bash
# Verificar logs localmente
npm install -D allure-playwright
ALLURE_ENABLED=true npm test
allure generate allure-results -o allure-report
```

### ❌ GitHub Pages não atualiza

1. Aguarde ~5 minutos (cache do GitHub)
2. Ctrl+Shift+R (hard refresh no navegador)
3. Verifique branch `gh-pages` existe:
   ```bash
   git branch -r | grep gh-pages
   ```

### ❌ Branch gh-pages não existe

Workflow cria automaticamente. Se não aparecer:

1. Vá para Actions
2. Veja se job "Generate Allure Report" passou
3. Verifique se há permissão no token

## 📝 Customizações

### Alterar branch de publicação

Em `.github/workflows/playwright.yml`:
```yaml
destination_dir: test-reports/${{ github.ref_name }}  # automaticamente main/develop/etc
```

### Adicionar mais branches

```yaml
on:
  push:
    branches: [ main, develop, staging ]  # ← adicione aqui
```

### Personalizar URL base

Se usar domínio customizado:
```yaml
cname: seu-dominio.com  # sem https://
```

## 🎉 Sucesso!

Após configurar e fazer push:

```
✅ GitHub Pages habilitado
✅ Workflow configurado com sharding
✅ Allure Report publicado automaticamente
✅ Disponível em: https://jessicaespindola.github.io/playwright-ts-portfolio/test-reports/main
```

---

**Próximos passos:**
1. Faça push das mudanças
2. Aguarde ~3 minutos
3. Acesse o link do relatório
4. Compartilhe com o time!
