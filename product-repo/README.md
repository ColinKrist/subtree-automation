# Product Repo

Product application with automated shared Playwright automation.

## Overview

This repository uses shared Playwright automation from `playwright-shared` via automated git subtree sync.

**v2.0**: Fully transparent subtree operations. Developers work normally - automation handles all sync.

## Shared Automation

Located at: `tools/playwright-shared/`

**Automatically synchronized** - no manual commands needed.

### How It Works

**When you edit shared code**:
1. Edit files in `tools/playwright-shared/`
2. Commit and push normally
3. GitHub Actions detects changes
4. Creates PR in `playwright-shared` repo automatically
5. After merge, syncs back to all products

**When shared repo updates**:
1. Change merged in `playwright-shared`
2. Workflow creates PR in this repo automatically
3. Review and merge
4. Changes integrated

**Zero git subtree commands required.**

## Development

### Setup

```bash
# Clone repo
git clone git@github.com:org/product-repo.git
cd product-repo

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Start dev server
npm run dev
```

### Running Tests

```bash
# Run all E2E tests
npm run test:e2e

# Debug mode
npm run test:e2e:debug

# UI mode
npm run test:e2e:ui

# Specific test
npm run test:e2e tests/e2e/userLogin.spec.ts
```

### Test Structure

```
tests/e2e/                    # Product-specific tests
tools/playwright-shared/      # Shared automation (auto-synced)
  ├─ src/
  │  ├─ pages/                # Shared Page Objects
  │  ├─ fixtures/             # Shared fixtures
  │  └─ utils/                # Helper functions
  └─ scripts/
     └─ sync.sh               # Manual sync (emergency only)
```

## Using Shared Components

Import from subtree path:

```typescript
import { test, expect } from '../../tools/playwright-shared/src/fixtures/baseFixture'
import { LoginPage } from '../../tools/playwright-shared/src/pages/LoginPage'

test('my test', async ({ page }) => {
  const loginPage = new LoginPage(page)
  await loginPage.goto()
  // ...
})
```

## Manual Sync (Rare)

Only needed if automation fails:

```bash
# Pull latest shared updates
npm run sync:shared -- pull

# Push your changes to shared
npm run sync:shared -- push
```

See [docs/MANUAL.md](../../docs/MANUAL.md) for details.

## Configuration

Sync behavior configured in `playwright-shared/.github/consumers.json`:

```json
{
  "repo": "org/product-repo",
  "subtree_path": "tools/playwright-shared",
  "branch_name_template": "sync/shared/{date}",
  "debounce_seconds": 300,
  "auto_merge": false
}
```

## CI/CD

### E2E Tests

Workflow: `.github/workflows/e2e-tests.yml`

Runs on:
- Every push to `main`
- Every PR

### Auto-Sync

Workflow: `.github/workflows/auto-sync-to-shared.yml`

Triggers when:
- Commits touch `tools/playwright-shared/`
- Automatically creates PR in shared repo

## Documentation

- [Architecture](../../docs/ARCHITECTURE.md)
- [Workflows](../../docs/WORKFLOWS.md)
- [Configuration](../../docs/CONFIGURATION.md)
- [Conflict Resolution](../../docs/CONFLICTS.md)
- [Migration Guide](../../docs/MIGRATION.md)

## Troubleshooting

**Automation not working?**
1. Check GitHub Actions tab
2. Verify `SUBTREE_SYNC_PAT` secret exists
3. Use manual sync as fallback

**Conflicts in sync PR?**
- AI attempts automatic resolution
- Review PR labeled `ai-resolved-conflicts`
- Manual corrections if needed

**Questions?**
- See docs in root `docs/` directory
- Ask in #qa-automation channel

