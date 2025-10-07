# Architecture

## System Design

```mermaid
flowchart LR
  A[playwright-shared<br/>Canonical Parent]
  B[product-repo-1<br/>Consumer]
  C[product-repo-2<br/>Consumer]
  D[CI: Shared Tests]
  E[CI: Product Tests]
  
  A -- git subtree pull --> B
  A -- git subtree pull --> C
  B -- PR via subtree split --> A
  C -- PR via subtree split --> A
  A --> D
  B --> E
  C --> E
```

## Repository Responsibilities

### `playwright-shared` (Parent)

**Purpose**: Canonical source for reusable Playwright automation components

**Contains**:
- Page Object Models (POMs)
- Shared fixtures and utilities
- Common test helpers
- Base Playwright configuration

**Does NOT contain**:
- Product-specific tests
- Product-specific configurations
- Business logic

**Structure**:
```
playwright-shared/
├─ src/
│  ├─ pages/          # Page Objects
│  ├─ components/     # Reusable UI components
│  ├─ fixtures/       # Custom fixtures
│  └─ utils/          # Helper functions
├─ tests/
│  └─ smoke/          # Validation tests for POMs
├─ playwright.config.ts
└─ package.json
```

### `product-repo` (Consumer)

**Purpose**: Product codebase that consumes shared automation

**Contains**:
- Product source code
- Product-specific E2E tests
- Subtree of `playwright-shared` at `tools/playwright-shared/`
- Product Playwright configuration (extends shared)

**Structure**:
```
product-repo/
├─ src/               # Product code
├─ tests/
│  └─ e2e/            # Product E2E tests
├─ tools/
│  └─ playwright-shared/  # Git subtree
├─ playwright.config.ts   # Extends tools/playwright-shared/playwright.config.ts
└─ package.json
```

## Page Object Model Pattern

**Shared POM** (`playwright-shared/src/pages/LoginPage.ts`):
```typescript
import { Page } from '@playwright/test'

export class LoginPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto('/login')
  }

  async login(username: string, password: string) {
    await this.page.fill('#username', username)
    await this.page.fill('#password', password)
    await this.page.click('button[type=submit]')
  }
}
```

**Product test** imports from subtree:
```typescript
import { test } from '@playwright/test'
import { LoginPage } from '../../tools/playwright-shared/src/pages/LoginPage'

test('user can login', async ({ page }) => {
  const login = new LoginPage(page)
  await login.goto()
  await login.login('user@test.com', 'password')
  // product-specific assertions...
})
```

## Sync Patterns

### Pull: Shared → Product
Products pull updates on their schedule (manually or via CI)

### Push: Product → Shared
Products propose changes via PR workflow using `git subtree split`

## Ownership Model

- **Shared repo**: Platform/QA infrastructure team owns
- **Product repos**: Product teams own, decide when to sync
- **Contributions**: Product teams create PRs to shared via subtree split

