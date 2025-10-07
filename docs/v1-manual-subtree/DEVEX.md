# Developer Experience

## Automation Scripts

### sync-shared.sh

```bash
#!/bin/bash
# tools/sync-shared.sh

set -e

ACTION=$1
SHARED_REMOTE="shared"
SHARED_BRANCH="main"
PREFIX="tools/playwright-shared"

case $ACTION in
  pull)
    echo "Pulling latest from $SHARED_REMOTE..."
    git fetch $SHARED_REMOTE
    git subtree pull --prefix=$PREFIX $SHARED_REMOTE $SHARED_BRANCH --squash
    echo "✓ Shared code updated"
    ;;
  
  push)
    FEATURE_BRANCH=${2:-"feature/sync-$(date +%s)"}
    echo "Pushing changes to $SHARED_REMOTE as $FEATURE_BRANCH..."
    git subtree split --prefix=$PREFIX -b temp-split
    git push $SHARED_REMOTE temp-split:refs/heads/$FEATURE_BRANCH
    git branch -D temp-split
    echo "✓ Branch pushed: $FEATURE_BRANCH"
    echo "→ Open PR: https://github.com/org/playwright-shared/compare/$FEATURE_BRANCH"
    ;;
  
  setup)
    echo "Setting up shared remote..."
    git remote add $SHARED_REMOTE git@github.com:org/playwright-shared.git 2>/dev/null || true
    git fetch $SHARED_REMOTE
    git subtree add --prefix=$PREFIX $SHARED_REMOTE $SHARED_BRANCH --squash
    echo "✓ Shared repo added at $PREFIX"
    ;;
  
  *)
    echo "Usage: ./tools/sync-shared.sh {setup|pull|push [branch-name]}"
    exit 1
    ;;
esac
```

Usage:
```bash
chmod +x tools/sync-shared.sh
./tools/sync-shared.sh setup
./tools/sync-shared.sh pull
./tools/sync-shared.sh push feature/my-fix
```

## Package.json Scripts

```json
{
  "scripts": {
    "test": "playwright test",
    "test:e2e": "playwright test tests/e2e",
    "test:shared": "cd tools/playwright-shared && npm test",
    "sync:pull": "git fetch shared && git subtree pull --prefix=tools/playwright-shared shared main --squash",
    "sync:push": "git subtree split --prefix=tools/playwright-shared -b shared-split && git push shared shared-split:refs/heads/feature/sync-$(date +%s) && git branch -D shared-split",
    "lint": "eslint . --ext ts,tsx",
    "format": "prettier --write \"**/*.{ts,tsx,json,md}\"",
    "prepare": "husky install"
  }
}
```

## Pre-commit Hooks (Husky)

### Install
```bash
npm install -D husky lint-staged @commitlint/cli @commitlint/config-conventional
npx husky install
```

### .husky/pre-commit
```bash
#!/bin/bash
npx lint-staged
```

### .husky/commit-msg
```bash
#!/bin/bash
npx --no -- commitlint --edit $1
```

### lint-staged.config.js
```javascript
module.exports = {
  '**/*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
  '**/*.{json,md}': ['prettier --write']
}
```

### commitlint.config.js
```javascript
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', ['shared', 'e2e', 'ci', 'docs']]
  }
}
```

## ESLint Config

```json
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:playwright/recommended"
  ],
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint", "playwright"],
  "root": true
}
```

## VS Code Settings

### .vscode/settings.json
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

### .vscode/extensions.json
```json
{
  "recommendations": [
    "ms-playwright.playwright",
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode"
  ]
}
```

## Playwright Config Extensions

### Product repo extends shared config

```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test'
import sharedConfig from './tools/playwright-shared/playwright.config'

export default defineConfig({
  ...sharedConfig,
  testDir: './tests/e2e',
  use: {
    ...sharedConfig.use,
    baseURL: process.env.BASE_URL || 'http://localhost:3000'
  }
})
```

## Local Development Flow

```bash
# 1. Clone product repo
git clone git@github.com:org/product-repo.git
cd product-repo

# 2. Install dependencies
npm install
npx playwright install

# 3. Setup shared subtree
./tools/sync-shared.sh setup

# 4. Run tests
npm run test:e2e

# 5. Make changes to shared code
vim tools/playwright-shared/src/pages/LoginPage.ts

# 6. Test changes
npm run test:shared

# 7. Push changes
./tools/sync-shared.sh push feature/fix-login

# 8. Open PR and merge

# 9. Pull merged changes
./tools/sync-shared.sh pull
```

## Troubleshooting

### Subtree conflicts
```bash
git subtree pull --prefix=tools/playwright-shared shared main --squash
# Resolve conflicts manually
git add .
git commit
```

### Remote already exists
```bash
git remote remove shared
./tools/sync-shared.sh setup
```

### TypeScript can't find imports
```bash
# Ensure tsconfig includes subtree path
{
  "include": ["src", "tests", "tools/playwright-shared/src"]
}
```

