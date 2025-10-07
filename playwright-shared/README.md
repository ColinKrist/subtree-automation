# Playwright Shared Automation

Canonical source for shared Playwright Page Objects, fixtures, and utilities.

## Overview

This repository contains reusable Playwright automation components that are automatically synchronized to product repositories via git subtree.

**v2.0**: Fully automated transparent subtree operations. Product teams never need to run git subtree commands manually.

## Structure

```
playwright-shared/
├─ src/
│  ├─ pages/              # Page Object Models
│  ├─ fixtures/           # Shared test fixtures
│  └─ utils/              # Helper utilities
├─ tests/
│  └─ smoke/              # Validation tests
├─ scripts/
│  └─ sync.sh             # Manual sync script (emergency use)
└─ .github/
   ├─ consumers.json      # Registered product repos
   └─ workflows/
      └─ sync-to-consumers.yml  # Auto-sync to products
```

## Usage

### For Shared Repo Maintainers

**Adding a consumer product**:

Edit `.github/consumers.json`:
```json
{
  "consumers": [
    {
      "repo": "org/new-product",
      "subtree_path": "tools/playwright-shared",
      "branch_name_template": "sync/shared/{date}",
      "debounce_seconds": 300,
      "auto_merge": false
    }
  ]
}
```

**Making changes**:
1. Edit files normally
2. Commit and push to `main`
3. Automation creates PRs in all consumer products
4. Product teams review and merge

### Testing

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Run all tests
npm test

# Run specific test
npm test tests/smoke/loginPage.spec.ts

# Debug mode
npm run test:debug

# UI mode
npm run test:ui
```

## Automation

**When you push to main**:
1. Workflow waits 5 minutes (debounce for batching)
2. For each consumer in `consumers.json`:
   - Clones consumer repo
   - Runs `git subtree pull`
   - Creates PR with changes
   - If conflicts: invokes AI resolution
3. Product teams receive GitHub notification

**No manual intervention required.**

## Consumer Products

Current consumers (from `consumers.json`):
- `org/product-repo-1` (manual merge, safe AI resolution)
- `org/product-repo-2` (auto-merge, aggressive AI resolution)

## Configuration

See [docs/CONFIGURATION.md](../../docs/CONFIGURATION.md) for customizing:
- Branch naming templates
- PR titles and descriptions
- Debounce timing
- AI conflict resolution modes
- Auto-merge settings

## Manual Override

In rare cases where automation fails:

```bash
# Emergency pull from product repo
npm run sync:shared -- pull

# Emergency push from product repo
npm run sync:shared -- push
```

See [docs/MANUAL.md](../../docs/MANUAL.md) for details.

## Contributing

**Internal changes**:
- Edit files directly
- Submit PR to this repo
- After merge, auto-syncs to products

**Changes from product teams**:
- Edit `tools/playwright-shared/` in product repo
- Commit and push normally
- Automation creates PR in this repo
- Review and merge

## Documentation

- [Architecture](../../docs/ARCHITECTURE.md)
- [Workflows](../../docs/WORKFLOWS.md)
- [Shared Actions](../../docs/SHARED_ACTIONS.md)
- [Configuration](../../docs/CONFIGURATION.md)
- [Conflict Resolution](../../docs/CONFLICTS.md)

## Version

**2.0.0** - Automated transparent subtree architecture

See [VERSION_LOG.md](../../VERSION_LOG.md) for changelog.

