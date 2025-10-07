# Artifacts

Implementation files for automated transparent git subtree architecture.

## Structure

```
artifacts/
├─ github-actions/              # Reusable GitHub Actions workflows
│  ├─ .github/workflows/
│  │  ├─ subtree-push.yml       # Product → Shared sync
│  │  ├─ subtree-pull.yml       # Shared → Product sync
│  │  ├─ conflict-resolver.yml  # AI conflict resolution
│  │  └─ commit-filter.yml      # Detect subtree changes
│  ├─ actions/
│  │  ├─ filter-commits/        # Composite action
│  │  ├─ split-subtree/         # Composite action
│  │  └─ ai-resolve/            # Composite action
│  └─ README.md
│
├─ playwright-shared/           # Shared automation repo
│  ├─ src/
│  │  ├─ pages/                 # Page Objects
│  │  ├─ fixtures/              # Shared fixtures
│  │  └─ utils/                 # Helper utilities
│  ├─ tests/smoke/              # Validation tests
│  ├─ scripts/sync.sh           # Manual sync script
│  ├─ .github/
│  │  ├─ consumers.json         # Consumer registry
│  │  └─ workflows/
│  │     └─ sync-to-consumers.yml
│  ├─ playwright.config.ts
│  ├─ package.json
│  └─ README.md
│
└─ product-repo/                # Product consumer repo
   ├─ tests/e2e/                # Product tests
   ├─ .github/workflows/
   │  └─ auto-sync-to-shared.yml
   ├─ playwright.config.ts
   ├─ package.json
   └─ README.md
```

## Usage

### 1. Setup github-actions Repository

```bash
# Create and initialize
gh repo create org/github-actions --public
git clone git@github.com:org/github-actions.git
cd github-actions

# Copy files
cp -r artifacts/github-actions/* .

# Commit and tag
git add .
git commit -m "feat: initial shared workflows v1.0.0"
git tag v1.0.0
git push origin main --tags
```

### 2. Setup playwright-shared Repository

```bash
# Create and initialize
gh repo create org/playwright-shared --public
git clone git@github.com:org/playwright-shared.git
cd playwright-shared

# Copy files
cp -r artifacts/playwright-shared/* .

# Make script executable
chmod +x scripts/sync.sh

# Install dependencies
npm install
npx playwright install

# Update consumers.json with actual repo names
vim .github/consumers.json

# Commit
git add .
git commit -m "feat: initial shared automation v2.0.0"
git push origin main
```

### 3. Setup Product Repository

```bash
# Clone existing product repo
git clone git@github.com:org/product-repo.git
cd product-repo

# Copy workflow file
cp artifacts/product-repo/.github/workflows/auto-sync-to-shared.yml .github/workflows/

# Initialize subtree (one-time)
git remote add shared git@github.com:org/playwright-shared.git
git fetch shared
git subtree add --prefix=tools/playwright-shared shared main --squash

# Update package.json
# Add script: "sync:shared": "bash tools/playwright-shared/scripts/sync.sh"

# Copy example test
cp artifacts/product-repo/tests/e2e/userLogin.spec.ts tests/e2e/

# Commit
git add .
git commit -m "feat: add automated subtree sync"
git push origin main
```

### 4. Configure Secrets

**In all repositories**:

Go to Settings → Secrets → Actions → New repository secret:

- Name: `SUBTREE_SYNC_PAT`
- Value: [GitHub Personal Access Token with `repo` scope]

**In playwright-shared** (for AI conflict resolution):

- Name: `ANTHROPIC_API_KEY`
- Value: [Claude API key]

## Testing

### Test subtree-push (Product → Shared)

```bash
# In product repo
cd product-repo

# Edit shared file
echo "// Test change" >> tools/playwright-shared/src/pages/LoginPage.ts

# Commit and push
git add .
git commit -m "test: verify auto-sync"
git push origin main

# Check Actions tab - should create PR in playwright-shared
```

### Test subtree-pull (Shared → Products)

```bash
# In playwright-shared
cd playwright-shared

# Edit file
echo "// Shared change" >> src/pages/DashboardPage.ts

# Commit and push
git add .
git commit -m "feat: update DashboardPage"
git push origin main

# Check Actions tab
# After debounce (5 min), should create PRs in consumer repos
```

### Test Manual Override

```bash
# In product repo
cd product-repo

# Pull manually
npm run sync:shared -- pull

# Push manually
npm run sync:shared -- push
```

## Customization

### Branch Naming

Edit workflow `with:` parameters:

```yaml
branch_name_template: 'custom/{repo_name}/{date}'
```

### PR Templates

```yaml
pr_title_template: 'chore(automation): sync from {repo}'
pr_body_template: |
  Custom PR description
  Commits: {commit_count}
  {commit_list}
```

### Debounce Timing

In `consumers.json`:

```json
{
  "debounce_seconds": 600  // 10 minutes
}
```

### Auto-Merge

```json
{
  "auto_merge": true
}
```

### AI Conflict Resolution

```json
{
  "conflict_resolution": {
    "enabled": true,
    "mode": "safe",  // or "aggressive"
    "ai_provider": "anthropic",
    "model": "claude-sonnet-4-5"
  }
}
```

## Monitoring

Check workflow runs:

```bash
# List recent runs
gh run list --workflow=auto-sync-to-shared.yml

# View specific run
gh run view <run-id>

# View logs
gh run view <run-id> --log
```

## Troubleshooting

**Workflow not triggering**:
- Verify path filter matches: `tools/playwright-shared/**`
- Check workflow file is on `main` branch
- Ensure PAT has correct permissions

**PR creation fails**:
- Verify `SUBTREE_SYNC_PAT` secret exists
- Check PAT has access to both repos
- Ensure branch name is unique (use `{timestamp}`)

**Conflicts not resolving**:
- Check `ANTHROPIC_API_KEY` is set
- Review conflict complexity
- Use safe mode for initial testing

## Documentation

See root `docs/` directory for complete documentation:

- [Architecture](../docs/ARCHITECTURE.md)
- [Workflows](../docs/WORKFLOWS.md)
- [Shared Actions](../docs/SHARED_ACTIONS.md)
- [Configuration](../docs/CONFIGURATION.md)
- [Conflicts](../docs/CONFLICTS.md)
- [Migration](../docs/MIGRATION.md)

## Version

**2.0.0** - Automated transparent subtree architecture

All artifacts correspond to v2.0 as documented in [VERSION_LOG.md](../VERSION_LOG.md).

