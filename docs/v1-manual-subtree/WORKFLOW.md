# Git Subtree Workflow

## Initial Setup (One-time)

### Add Shared Repo as Subtree

```bash
cd product-repo

# Add shared remote
git remote add shared git@github.com:org/playwright-shared.git
git fetch shared

# Add as subtree under tools/playwright-shared
git subtree add --prefix=tools/playwright-shared shared main --squash

git push origin main
```

**Options**:
- `--squash`: Condenses shared history into single commit (recommended for cleaner history)
- Omit `--squash`: Preserves full shared repo history

## Regular Operations

### Pull Updates from Shared

```bash
# Fetch latest from shared
git fetch shared

# Pull into subtree
git subtree pull --prefix=tools/playwright-shared shared main --squash

# Resolve conflicts if any, then push
git push origin main
```

**When to pull**:
- Before starting new feature work
- Weekly/bi-weekly cadence
- When shared announces breaking changes
- Can be automated in CI

### Push Changes Back to Shared

#### Option A: Direct Push (requires write access)

```bash
# Make changes under tools/playwright-shared/
git add tools/playwright-shared/
git commit -m "fix: update LoginPage selector"

# Push subtree directly to shared main
git subtree push --prefix=tools/playwright-shared shared main
```

⚠️ Pushes directly to `main` - not recommended without review.

#### Option B: Create PR Branch (recommended)

```bash
# Make changes under tools/playwright-shared/
git add tools/playwright-shared/
git commit -m "fix: update LoginPage selector"

# Split subtree into separate branch
git subtree split --prefix=tools/playwright-shared -b shared-split

# Push to shared repo as feature branch
git push shared shared-split:refs/heads/feature/from-product-x

# Clean up local branch
git branch -D shared-split
```

Then open PR in `playwright-shared` from `feature/from-product-x` → `main`.

### After PR Merged

```bash
# Pull merged changes back
git fetch shared
git subtree pull --prefix=tools/playwright-shared shared main --squash
```

## NPM Scripts (package.json)

```json
{
  "scripts": {
    "sync:shared:pull": "git fetch shared && git subtree pull --prefix=tools/playwright-shared shared main --squash",
    "sync:shared:push": "git subtree split --prefix=tools/playwright-shared -b shared-split && git push shared shared-split:refs/heads/feature/sync",
    "test:e2e": "playwright test tests/e2e"
  }
}
```

Usage:
```bash
npm run sync:shared:pull
npm run sync:shared:push
```

## Conflict Resolution

If conflicts occur during `subtree pull`:

```bash
# 1. Pull will pause with conflicts
git subtree pull --prefix=tools/playwright-shared shared main --squash

# 2. Resolve conflicts in tools/playwright-shared/
# Edit files, keep desired changes

# 3. Complete merge
git add tools/playwright-shared/
git commit

# 4. Push
git push origin main
```

## Best Practices

- **Always pull before push** - Stay synchronized
- **Focused commits** - Changes to shared code should be separate commits
- **Use squash** - Keeps product repo history clean
- **Test before pushing** - Run shared tests locally: `cd tools/playwright-shared && npm test`
- **Branch naming** - Use descriptive branches for PRs: `feature/fix-login-selector`

