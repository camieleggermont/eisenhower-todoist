# Azure Deployment Guide

## Prerequisites

1. An Azure subscription
2. A Todoist App registered at https://developer.todoist.com/appconsole.html

## Register a Todoist App

1. Go to https://developer.todoist.com/appconsole.html
2. Create a new app
3. Note the **Client ID** and **Client Secret**
4. Add an OAuth redirect URL: `https://<your-domain>/auth/callback`
   - For local dev: `http://localhost:3000/auth/callback`

## Deploy to Azure App Service

### 1. Create the App Service

```bash
az group create --name rg-eisenhower --location westeurope
az appservice plan create --name plan-eisenhower --resource-group rg-eisenhower --sku B1 --is-linux
az webapp create --name eisenhower-todoist --resource-group rg-eisenhower --plan plan-eisenhower --runtime "NODE:20-lts"
```

### 2. Configure Environment Variables

```bash
az webapp config appsettings set --name eisenhower-todoist --resource-group rg-eisenhower --settings \
  TODOIST_CLIENT_ID="your_client_id" \
  TODOIST_CLIENT_SECRET="your_client_secret" \
  SESSION_SECRET="$(openssl rand -hex 32)" \
  NEXT_PUBLIC_BASE_URL="https://eisenhower-todoist.azurewebsites.net"
```

### 3. Configure Startup Command

```bash
az webapp config set --name eisenhower-todoist --resource-group rg-eisenhower --startup-file "node .next/standalone/server.js"
```

### 4. Deploy

You can deploy via GitHub Actions, Azure DevOps, or the Azure CLI:

```bash
# Build locally
npm run build

# Deploy the standalone output
az webapp deploy --name eisenhower-todoist --resource-group rg-eisenhower --src-path .next/standalone --type zip
```

### 5. Update Todoist Redirect URI

In the Todoist App Console, update the OAuth redirect URL to:
```
https://eisenhower-todoist.azurewebsites.net/auth/callback
```

## Environment Variables Reference

| Variable | Description |
|----------|-------------|
| `TODOIST_CLIENT_ID` | From Todoist App Console |
| `TODOIST_CLIENT_SECRET` | From Todoist App Console |
| `SESSION_SECRET` | Random 32+ char hex string for cookie encryption |
| `NEXT_PUBLIC_BASE_URL` | Full URL of the deployed app (no trailing slash) |

## Local Development

```bash
cp .env.example .env.local
# Fill in your Todoist app credentials and a session secret
npm run dev
```

Then open http://localhost:3000.
