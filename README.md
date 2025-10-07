# Playwright Shared Automation Architecture

Automated git subtree-based approach to sharing Playwright automation code across multiple product repositories with zero developer friction.

## Overview

**Two-repository architecture with automated sync**:
- **`playwright-shared`** - Canonical source for reusable Page Objects, fixtures, utilities
- **`product-repos`** - Consumer repositories with automated subtree sync (transparent to developers)
- **`github-actions`** - Shared reusable workflows for subtree operations

## Developer Experience

Developers work normally - no git subtree commands needed:

```bash
# Edit shared code in product repo
vim tools/playwright-shared/src/pages/LoginPage.ts

# Normal git workflow
git add .
git commit -m "fix: update login selector"
git push

# ✨ Automation handles everything:
# - Detects change in subtree path
# - Creates PR in playwright-shared automatically
# - After merge, syncs back to all products
# - Handles conflicts with AI assistance
```

## Key Features

- **Invisible to developers** - No subtree commands in daily workflow
- **Automated bidirectional sync** - GitHub Actions handle push/pull operations
- **Intelligent filtering** - Only relevant commits trigger operations
- **Debounced updates** - Batches changes to reduce noise
- **AI conflict resolution** - Automatic merge conflict handling
- **Reusable workflows** - Shared GitHub Actions for any subtree use case
- **Manual override** - Single bash script when needed

## Quick Start

### For Shared Repo
```bash
git clone git@github.com:org/playwright-shared.git
cd playwright-shared
npm install
npx playwright install
npm test
```

### For Product Repo (First Time Setup)
```bash
git clone git@github.com:org/product-repo.git
cd product-repo

# One-time setup
npm run sync:shared -- setup

# That's it! Automation handles the rest.
```

### Manual Operations (Rare)
```bash
# Pull latest shared updates
npm run sync:shared -- pull

# Push changes to shared (creates PR)
npm run sync:shared -- push
```

## Architecture

```
┌─────────────────────────────────────────────┐
│       github-actions (Shared Workflows)     │
│  - subtree-push.yml                         │
│  - subtree-pull.yml                         │
│  - conflict-resolver.yml                    │
└─────────────────────────────────────────────┘
                       ▲
                       │ (reused by)
         ┌─────────────┴─────────────┐
         │                           │
┌────────▼────────┐         ┌────────▼────────┐
│ playwright-     │         │  product-repo   │
│ shared          │◄────────┤                 │
│                 │         │  tools/         │
│ Auto-syncs to   │────────►│  playwright-    │
│ all products    │         │  shared/        │
└─────────────────┘         └─────────────────┘
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md) - System design and automation flows
- [Workflows](docs/WORKFLOWS.md) - GitHub Actions and automation details
- [Shared Actions](docs/SHARED_ACTIONS.md) - Reusable workflow documentation
- [Configuration](docs/CONFIGURATION.md) - Customizing branch names, parameters
- [Conflict Resolution](docs/CONFLICTS.md) - AI-assisted merge strategies
- [Migration Guide](docs/MIGRATION.md) - Upgrading from v1
- [Manual Operations](docs/MANUAL.md) - Bash script reference

## Repository Structure

### playwright-shared
```
playwright-shared/
├─ src/
│  ├─ pages/              # Page Objects
│  ├─ components/         # Reusable UI components
│  ├─ fixtures/           # Custom fixtures
│  └─ utils/              # Helper functions
├─ scripts/
│  └─ sync.sh             # Manual sync script (copied to products)
├─ tests/
│  └─ smoke/              # Validation tests
├─ .github/
│  ├─ consumers.json      # Registered product repos
│  └─ workflows/
│     └─ sync-to-consumers.yml
├─ playwright.config.ts
└─ package.json
```

### product-repo
```
product-repo/
├─ src/                   # Product code
├─ tests/
│  └─ e2e/                # Product E2E tests
├─ tools/
│  └─ playwright-shared/  # Git subtree (auto-synced)
├─ .github/
│  └─ workflows/
│     └─ auto-sync-to-shared.yml
├─ playwright.config.ts
└─ package.json
```

### github-actions (Reusable Workflows)
```
github-actions/
├─ .github/workflows/
│  ├─ subtree-push.yml         # Reusable: Product → Shared sync
│  ├─ subtree-pull.yml         # Reusable: Shared → Product sync
│  ├─ conflict-resolver.yml    # Reusable: AI conflict resolution
│  └─ commit-filter.yml        # Reusable: Detect subtree changes
└─ README.md
```

## Version

**Current**: v2.0 (Automated Transparent Subtree)

See [VERSION_LOG.md](VERSION_LOG.md) for changelog.

## Migration

Upgrading from v1 (manual)? See [docs/MIGRATION.md](docs/MIGRATION.md).
