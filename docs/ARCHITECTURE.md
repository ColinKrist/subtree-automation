# Architecture

## System Design

### Three-Repository Model

```mermaid
flowchart TB
  subgraph shared_actions["github-actions (Reusable Workflows)"]
    subtree_push[subtree-push.yml]
    subtree_pull[subtree-pull.yml]
    conflict_resolver[conflict-resolver.yml]
    commit_filter[commit-filter.yml]
  end
  
  subgraph shared["playwright-shared (Canonical Source)"]
    pom[Page Objects]
    fixtures[Fixtures]
    utils[Utils]
    consumers[consumers.json]
    sync_script[scripts/sync.sh]
  end
  
  subgraph prod1["product-repo-1"]
    sub1[tools/playwright-shared/]
    tests1[E2E Tests]
    workflow1[Workflows using<br/>shared actions]
  end
  
  subgraph prod2["product-repo-2"]
    sub2[tools/playwright-shared/]
    tests2[E2E Tests]
    workflow2[Workflows using<br/>shared actions]
  end
  
  shared_actions -.->|uses| shared
  shared_actions -.->|uses| prod1
  shared_actions -.->|uses| prod2
  
  shared -->|auto PR| sub1
  shared -->|auto PR| sub2
  
  sub1 -.->|auto PR on commit| shared
  sub2 -.->|auto PR on commit| shared
  
  sub1 --> tests1
  sub2 --> tests2
```

## Repository Responsibilities

### `github-actions` (Reusable Workflows)

**Purpose**: Centralized, reusable GitHub Actions workflows for subtree operations

**Contains**:
- Parameterized workflow definitions
- Composite actions for common operations
- Reusable across any subtree use case (not just Playwright)

**Workflows**:

**1. `subtree-push.yml`** - Sync from product to shared
```yaml
inputs:
  subtree_prefix:
    description: 'Path to subtree in consumer repo'
    required: true
  shared_repo:
    description: 'Target shared repository'
    required: true
  branch_name_template:
    description: 'Branch naming pattern'
    default: 'auto-sync/{repo}/{sha}'
  pr_title_template:
    description: 'PR title pattern'
    default: 'Auto-sync from {repo}'
```

**2. `subtree-pull.yml`** - Sync from shared to product
```yaml
inputs:
  subtree_prefix:
    description: 'Path to subtree in consumer repo'
    required: true
  shared_repo:
    description: 'Source shared repository'
    required: true
  debounce_seconds:
    description: 'Wait time for batching'
    default: 300
  enable_auto_merge:
    description: 'Auto-merge if tests pass'
    default: false
```

**3. `conflict-resolver.yml`** - AI-assisted conflict resolution
```yaml
inputs:
  resolution_mode:
    description: 'safe (PR review) or aggressive (auto-commit)'
    default: 'safe'
  ai_provider:
    description: 'anthropic, openai, or github-copilot'
    default: 'anthropic'
```

**4. `commit-filter.yml`** - Detect subtree-relevant commits
```yaml
inputs:
  subtree_prefix:
    description: 'Path to monitor'
    required: true
outputs:
  has_changes:
    description: 'true if subtree affected'
  relevant_commits:
    description: 'List of commit SHAs'
```

**Structure**:
```
github-actions/
├─ .github/workflows/
│  ├─ subtree-push.yml
│  ├─ subtree-pull.yml
│  ├─ conflict-resolver.yml
│  └─ commit-filter.yml
├─ actions/
│  ├─ filter-commits/
│  │  └─ action.yml
│  ├─ split-subtree/
│  │  └─ action.yml
│  └─ ai-resolve/
│     └─ action.yml
└─ README.md
```

---

### `playwright-shared` (Canonical Parent)

**Purpose**: Single source of truth for reusable Playwright automation

**Contains**:
- Page Object Models (POMs)
- Shared fixtures and utilities
- Common test helpers
- Base Playwright configuration
- **Consumer registry** (`consumers.json`)
- **Sync script** (distributed to products)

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
├─ scripts/
│  └─ sync.sh         # Manual operations script
├─ tests/
│  └─ smoke/          # Validation tests for POMs
├─ .github/
│  ├─ consumers.json  # Registered product repos
│  └─ workflows/
│     └─ sync-to-consumers.yml
├─ playwright.config.ts
└─ package.json
```

**consumers.json**:
```json
{
  "consumers": [
    {
      "repo": "org/product-repo-1",
      "subtree_path": "tools/playwright-shared",
      "branch_name_template": "sync/shared/{date}",
      "auto_merge": false
    },
    {
      "repo": "org/product-repo-2",
      "subtree_path": "tools/playwright-shared",
      "branch_name_template": "chore/playwright-sync-{sha}",
      "auto_merge": true
    }
  ]
}
```

---

### `product-repo` (Consumer)

**Purpose**: Product codebase that transparently consumes shared automation

**Contains**:
- Product source code
- Product-specific E2E tests
- Subtree of `playwright-shared` at `tools/playwright-shared/`
- Product Playwright configuration (extends shared)
- **Automated workflows** using shared actions

**Structure**:
```
product-repo/
├─ src/               # Product code
├─ tests/
│  └─ e2e/            # Product E2E tests
├─ tools/
│  └─ playwright-shared/  # Git subtree (auto-synced)
│     ├─ src/
│     ├─ scripts/
│     │  └─ sync.sh   # Manual override script
│     └─ ...
├─ .github/
│  └─ workflows/
│     └─ auto-sync-to-shared.yml
├─ playwright.config.ts   # Extends tools/playwright-shared/playwright.config.ts
└─ package.json
```

**Workflow configuration** (`.github/workflows/auto-sync-to-shared.yml`):
```yaml
name: Auto-Sync to Shared

on:
  push:
    branches: [main]
    paths:
      - 'tools/playwright-shared/**'

jobs:
  sync:
    uses: org/github-actions/.github/workflows/subtree-push.yml@v1
    with:
      subtree_prefix: 'tools/playwright-shared'
      shared_repo: 'org/playwright-shared'
      branch_name_template: 'sync/{repo_name}/{timestamp}'
      pr_title_template: 'Auto-sync from {repo_name}'
      pr_body_template: |
        Automated sync from {repo_name}
        
        Commits: {commit_list}
        Triggered by: {actor}
    secrets:
      GH_PAT: ${{ secrets.GH_PAT }}
```

---

## Automation Flows

### Flow 1: Product → Shared (Developer commits to subtree)

```mermaid
sequenceDiagram
  actor Dev as Developer
  participant P as product-repo
  participant GHA as GitHub Actions<br/>(shared workflows)
  participant S as playwright-shared
  participant PR as Pull Request
  
  Dev->>P: Edit tools/playwright-shared/
  Dev->>P: git commit & push
  
  P->>GHA: Trigger: push to tools/playwright-shared/**
  GHA->>GHA: Run commit-filter.yml<br/>(check if relevant)
  
  alt Has relevant changes
    GHA->>P: git subtree split --squash
    GHA->>S: Push to branch: sync/{repo}/{sha}
    GHA->>PR: Create PR in playwright-shared
    
    Note over PR: Team reviews PR
    PR->>S: Merge to main
    
    Note over S: Triggers Flow 2
  else No relevant changes
    GHA->>GHA: Skip (no PR created)
  end
```

### Flow 2: Shared → Products (Change in shared repo)

```mermaid
sequenceDiagram
  participant S as playwright-shared
  participant GHA as GitHub Actions<br/>(shared workflows)
  participant C as consumers.json
  participant P1 as product-repo-1
  participant P2 as product-repo-2
  participant AI as AI Resolver
  
  S->>GHA: Push to main branch
  GHA->>GHA: Debounce 5 minutes<br/>(wait for more commits)
  
  GHA->>C: Read registered consumers
  
  par Sync to all products
    GHA->>P1: Clone repo
    GHA->>P1: git subtree pull --squash
    
    alt No conflicts
      GHA->>P1: Create PR (auto-sync)
    else Conflicts detected
      GHA->>AI: Invoke conflict-resolver.yml
      AI->>AI: Resolve conflicts with AI
      AI->>P1: Create PR (needs review)
    end
  and
    GHA->>P2: Clone repo
    GHA->>P2: git subtree pull --squash
    
    alt No conflicts
      GHA->>P2: Create PR (auto-sync)
    else Conflicts detected
      GHA->>AI: Invoke conflict-resolver.yml
      AI->>AI: Resolve conflicts with AI
      AI->>P2: Create PR (needs review)
    end
  end
```

### Flow 3: Manual Override (Rare cases)

```mermaid
sequenceDiagram
  actor Dev as Developer
  participant P as product-repo
  participant Script as tools/playwright-shared/<br/>scripts/sync.sh
  participant S as playwright-shared
  
  Dev->>Script: npm run sync:shared -- pull
  Script->>S: git fetch shared
  Script->>P: git subtree pull --squash
  
  Note over Dev: Or push manually
  
  Dev->>Script: npm run sync:shared -- push
  Script->>P: git subtree split
  Script->>S: Push to feature branch
  Script->>Dev: Print: "Pushed to branch: ..."
```

---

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

---

## Configuration Schema

### Branch Name Templates

Supports interpolation:
- `{repo}` - Repository name
- `{repo_name}` - Repository name without org
- `{org}` - Organization name
- `{sha}` - Commit SHA (short)
- `{sha_full}` - Full commit SHA
- `{timestamp}` - Unix timestamp
- `{date}` - ISO date (YYYY-MM-DD)
- `{actor}` - GitHub username who triggered

**Examples**:
- `auto-sync/{repo_name}/{timestamp}` → `auto-sync/product-repo-1/1696723200`
- `feat/shared-{date}` → `feat/shared-2025-10-07`
- `sync-by-{actor}-{sha}` → `sync-by-johndoe-a1b2c3d`

### PR Template Variables

Same interpolation plus:
- `{commit_list}` - Bulleted list of commits
- `{files_changed}` - Count of files changed

---

## Ownership Model

- **Shared Actions**: Platform team owns, versions, maintains
- **Shared Repo**: Platform/QA infrastructure team owns
- **Product Repos**: Product teams own, control merge timing
- **Contributions**: Automatic via workflow, reviewed as PRs

---

## Design Principles

1. **Transparency**: Developers never run subtree commands
2. **Configurability**: Every workflow parameter customizable
3. **Reusability**: Shared actions work for any subtree scenario
4. **Noise Reduction**: Intelligent filtering of commits
5. **Batching**: Debounce to reduce PR spam
6. **Safety**: AI resolutions create PRs, not direct commits (by default)
7. **Autonomy**: Products control when to merge sync PRs

