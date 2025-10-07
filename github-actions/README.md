# GitHub Actions - Reusable Subtree Workflows

Reusable GitHub Actions workflows for automated git subtree operations.

## Overview

Centralized, parameterized workflows for transparent git subtree sync between repositories. Designed for reuse across any subtree scenario, not just Playwright automation.

## Workflows

### 1. subtree-push.yml

Automates pushing subtree changes from consumer to shared repo.

**Usage**:
```yaml
jobs:
  sync:
    uses: org/github-actions/.github/workflows/subtree-push.yml@v1
    with:
      subtree_prefix: 'tools/playwright-shared'
      shared_repo: 'org/playwright-shared'
      branch_name_template: 'auto-sync/{repo_name}/{timestamp}'
      pr_title_template: '🔄 Auto-sync from {repo_name}'
    secrets:
      GH_PAT: ${{ secrets.SUBTREE_SYNC_PAT }}
```

### 2. subtree-pull.yml

Automates pulling updates from shared to consumer repos.

**Usage**:
```yaml
jobs:
  sync:
    uses: org/github-actions/.github/workflows/subtree-pull.yml@v1
    with:
      subtree_prefix: 'tools/playwright-shared'
      shared_repo: 'org/playwright-shared'
      target_repo: 'org/product-repo'
      debounce_seconds: 300
      enable_conflict_resolution: true
    secrets:
      GH_PAT: ${{ secrets.SUBTREE_SYNC_PAT }}
      ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

### 3. conflict-resolver.yml

AI-assisted merge conflict resolution.

**Usage**:
```yaml
jobs:
  resolve:
    uses: org/github-actions/.github/workflows/conflict-resolver.yml@v1
    with:
      repo_path: './consumer-repo'
      resolution_mode: 'safe'
      ai_provider: 'anthropic'
      model: 'claude-sonnet-4-5'
    secrets:
      ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

### 4. commit-filter.yml

Detects if commits affect subtree path.

**Usage**:
```yaml
jobs:
  check:
    uses: org/github-actions/.github/workflows/commit-filter.yml@v1
    with:
      subtree_prefix: 'tools/playwright-shared'
```

## Template Variables

Customize branch names, PR titles, and descriptions:

- `{repo}` - Full repo path (org/repo-name)
- `{repo_name}` - Repository name only
- `{org}` - Organization name
- `{sha}` - Short commit SHA (7 chars)
- `{sha_full}` - Full commit SHA
- `{timestamp}` - Unix timestamp
- `{date}` - ISO date (YYYY-MM-DD)
- `{datetime}` - ISO datetime
- `{actor}` - GitHub username
- `{commit_list}` - Bulleted list of commits
- `{commit_count}` - Number of commits

## Versioning

Workflows are versioned using Git tags:

```yaml
# Pin to major version (recommended)
uses: org/github-actions/.github/workflows/subtree-push.yml@v1

# Pin to specific version
uses: org/github-actions/.github/workflows/subtree-push.yml@v1.2.0

# Use latest (unstable)
uses: org/github-actions/.github/workflows/subtree-push.yml@main
```

## Requirements

### Secrets

**Required**:
- `GH_PAT` - GitHub Personal Access Token with `repo` scope

**Optional** (for AI conflict resolution):
- `ANTHROPIC_API_KEY` - Claude API key
- `OPENAI_API_KEY` - OpenAI API key

### Permissions

PAT must have access to both source and target repositories.

## Examples

### Playwright Automation Sync

**Product Repo → Shared**:
```yaml
# .github/workflows/auto-sync-to-shared.yml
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
    secrets:
      GH_PAT: ${{ secrets.SUBTREE_SYNC_PAT }}
```

**Shared → Product Repos**:
```yaml
# .github/workflows/sync-to-consumers.yml
name: Sync to Consumers

on:
  push:
    branches: [main]

jobs:
  sync:
    strategy:
      matrix:
        consumer: ['org/product-1', 'org/product-2']
    uses: org/github-actions/.github/workflows/subtree-pull.yml@v1
    with:
      subtree_prefix: 'tools/playwright-shared'
      shared_repo: 'org/playwright-shared'
      target_repo: ${{ matrix.consumer }}
    secrets:
      GH_PAT: ${{ secrets.SUBTREE_SYNC_PAT }}
```

### API Helpers Sync

Same workflows, different paths:

```yaml
with:
  subtree_prefix: 'lib/api-helpers'
  shared_repo: 'org/api-shared'
```

### UI Components Sync

```yaml
with:
  subtree_prefix: 'components/shared-ui'
  shared_repo: 'org/ui-components'
```

## Configuration

See [docs/SHARED_ACTIONS.md](../../docs/SHARED_ACTIONS.md) for full configuration options.

## Development

### Adding New Workflows

1. Create workflow in `.github/workflows/`
2. Define inputs and outputs
3. Test in staging environment
4. Tag new version
5. Update documentation

### Testing Changes

```bash
# Test in separate repo first
uses: org/github-actions/.github/workflows/subtree-push.yml@feature-branch
```

### Versioning Strategy

- Major version: Breaking changes
- Minor version: New features
- Patch version: Bug fixes

## Contributing

1. Fork repository
2. Create feature branch
3. Test thoroughly in staging
4. Submit PR with description
5. Update documentation

## License

MIT

## Support

- Documentation: [docs/](../../docs/)
- Issues: GitHub Issues
- Questions: #platform-automation channel

