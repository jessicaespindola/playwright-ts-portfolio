# 🚀 Escalabilidade: Guia de Configuração Multi-Ambiente

Este documento descreve como executar o projeto em diferentes ambientes (Dev, Staging, Prod) e configurar CI/CD com GitHub Actions.

## 📋 Sumário
1. [Configuração de Ambientes](#configuração-de-ambientes)
2. [Allure Report](#allure-report)
3. [GitHub Actions CI/CD](#github-actions-cicd)
4. [Executando Testes](#executando-testes)

---

## 🔧 Configuração de Ambientes

### Variáveis de Ambiente

Copie `.env.example` para `.env.local` e ajuste conforme necessário:

```bash
cp .env.example .env.local
```

### Variáveis por Ambiente

| Variável | Dev | Staging | Prod |
|----------|-----|---------|------|
| `ENV` | `dev` | `staging` | `prod` |
| `BASE_URL` | `http://localhost:3000` | `https://staging.app.com` | `https://app.com` |
| `API_URL` | `http://localhost:3000/api` | `https://staging.app.com/api` | `https://app.com/api` |
| `HEADLESS` | `false` | `true` | `true` |
| `WORKERS` | `2` | `4` | `8` |
| `RETRIES` | `1` | `2` | `0` |

### Exemplo: Staging

```bash
# .env.staging
ENV=staging
STAGING_BASE_URL=https://staging.example.com
STAGING_API_URL=https://staging.example.com/api
TEST_USER=test@staging.example.com
TEST_PASS=secure_password_123
HEADLESS=true
WORKERS=4
ALLURE_ENABLED=true
```

### Exemplo: Produção

```bash
# .env.prod
ENV=prod
PROD_BASE_URL=https://app.example.com
PROD_API_URL=https://app.example.com/api
TEST_USER=test@example.com
TEST_PASS=prod_password_secure
HEADLESS=true
WORKERS=8
RETRIES=0
ALLURE_ENABLED=true
```

### Ativando Variáveis

O `playwright.config.ts` carrega automaticamente:
1. `.env.local` (local development)
2. `.env` (default fallback)

Para forçar um ambiente específico:

```bash
# Development
ENV=dev npm test

# Staging
ENV=staging npm test

# Production (read-only, sem modificações)
ENV=prod npm test -- --reporter=list
```

---

## 📊 Allure Report

### Instalação

```bash
npm install -D allure-playwright allure-commandline
```

### Executando Testes com Allure

```bash
# Rodar testes com Allure habilitado
ALLURE_ENABLED=true npm test

# Gerar relatório HTML
allure generate allure-results -o allure-report --clean

# Abrir relatório no navegador
allure open allure-report
```

### Funcionalidades do Allure

- **Timeline**: Visualizar execução ao longo do tempo
- **Test Cases**: Detalhes de cada teste (logs, screenshots, duração)
- **Trends**: Histórico de execuções para detectar degradação
- **Severity & Categories**: Agrupar testes por severidade

### Ignorar Histórico

Para não manter histórico entre execuções:

```bash
rm -rf allure-results
ALLURE_ENABLED=true npm test
allure generate allure-results -o allure-report --clean
```

---

## 🐙 GitHub Actions CI/CD

### Workflow File

O arquivo `.github/workflows/playwright.yml` configura:

- **Triggers**: Push, PR, schedule diário
- **Sharding**: Divide testes em 4 shards executados em paralelo
- **Allure Report**: Gera relatório e publica no GitHub Pages
- **Artifacts**: Preserva resultados por 30 dias
- **PR Comments**: Comenta resultado nos PRs

### Características

#### 1️⃣ Execução em Paralelo (Sharding)

```yaml
strategy:
  matrix:
    shardIndex: [1, 2, 3, 4]
    shardTotal: [4]
```

Cada shard executa `1/4` dos testes em paralelo, acelerando o pipeline:

- **Sem Sharding**: ~5 minutos (todos os testes sequenciais)
- **Com Sharding (4 shards)**: ~2 minutos (paralelo)

#### 2️⃣ Upload de Artefatos

Todos os resultados são uploadados:
```yaml
allure-results-shard-1
allure-results-shard-2
allure-results-shard-3
allure-results-shard-4
```

#### 3️⃣ Geração de Relatório

O job `report` baixa todos os resultados, mescla históricos e:
- Gera relatório Allure
- Publica no GitHub Pages (branch `gh-pages`)
- Comenta no PR com link

### Configurando GitHub Pages

1. Vá para **Settings** > **Pages**
2. Source: **Deploy from a branch**
3. Branch: `gh-pages`
4. Folder: `/ (root)`
5. Salve

URL do relatório:
```
https://username.github.io/playwright-ts-portfolio/test-reports/main
```

### Secrets Recomendados

Configure no GitHub:
```
STAGING_BASE_URL=https://staging.example.com
STAGING_API_URL=https://staging.example.com/api
PROD_BASE_URL=https://app.example.com
PROD_API_URL=https://app.example.com/api
SLACK_WEBHOOK=https://hooks.slack.com/... (opcional)
```

### Monitorando Execução

1. Vá para **Actions**
2. Clique no workflow mais recente
3. Veja o progresso de cada shard
4. Downloads de artifacts após conclusão

---

## 🏃 Executando Testes

### Local - Development

```bash
# Mode headed (browser visível)
ENV=dev HEADLESS=false npm test

# Mode headless (sem UI)
ENV=dev npm test

# Teste específico
ENV=dev npm test -- tests/login.spec.ts
```

### Local - Staging

```bash
# Simular ambiente staging localmente
ENV=staging npm test -- --reporter=list
```

### CI/CD - GitHub Actions

O workflow roda automaticamente:
- Em cada **push** para `main` ou `develop`
- Em cada **pull request**
- Diariamente às **2 AM UTC**

### Debug de Testes

```bash
# Modo Debug (pause em breakpoints)
ENV=dev npm test -- --debug

# UI Interativa
ENV=dev npm test -- --ui

# Headed + Debug
ENV=dev HEADLESS=false npm test -- --debug
```

### Limitando Execução

```bash
# Só Chromium
npm test -- --project=chromium

# Apenas 2 workers
WORKERS=2 npm test

# Reexecutar falhos
npm test -- --last-failed
```

---

## 🔍 Exemplo Prático: Deploy Staging → Prod

### 1. Validar em Staging

```bash
ENV=staging npm test
```

### 2. Upload Relatório

```bash
ALLURE_ENABLED=true ENV=staging npm test
allure generate allure-results -o allure-report --clean
```

Relatório: `https://yourusername.github.io/playwright-ts-portfolio/test-reports/develop`

### 3. Deploy para Produção

```bash
# Apenas verificação (read-only)
ENV=prod npm test -- --reporter=list --reporter=json
```

### 4. Histórico & Trends

Allure mantém histórico automático via `allure-results/history/`:
- Cada execução registra timestamp
- Gráficos de trend atualizam automaticamente
- Detecta degradação de performance

---

## 📝 Checklist para Novos Ambientes

- [ ] Criar `.env.{environment}`
- [ ] Configurar `BASE_URL` e `API_URL`
- [ ] Atualizar credenciais de teste
- [ ] Ajustar `WORKERS` e `RETRIES`
- [ ] Adicionar secrets no GitHub
- [ ] Testar workflow manualmente
- [ ] Configurar GitHub Pages
- [ ] Documentar novos endpoints

---

## 🚨 Troubleshooting

### ❌ Tests falham em Staging mas passam em Dev

```bash
# Verificar URL
ENV=staging npm test -- --reporter=list -g "should"

# Inspecionar ambiente
ENV=staging node -e "console.log(process.env.STAGING_BASE_URL)"
```

### ❌ Allure report não gera

```bash
# Verificar resultados
ls -la allure-results/

# Instalar CLI
npm install -g allure-commandline

# Debug
allure generate allure-results -o allure-report --clean -vv
```

### ❌ GitHub Pages não atualiza

1. Verifique branch `gh-pages` existe
2. Confirme workflow tem permissão: `actions: write`
3. Limpe cache: Settings > Pages > "Clear cache"

---

## 🎯 Próximos Passos

- [ ] Integrar notificações Slack/Teams
- [ ] Adicionar performance benchmarks
- [ ] Configurar alerts para degradação
- [ ] Expandir matriz de browsers (Firefox, WebKit)
- [ ] Implementar retry intelligente por tipo de falha
