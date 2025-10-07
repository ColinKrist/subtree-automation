# Configuration

Customizing automated subtree workflows for your project needs.

---

## Overview

All automation is configurable via:
1. **Workflow inputs** - Parameters passed to reusable workflows
2. **Consumer registry** - `consumers.json` in shared repo
3. **Template variables** - Dynamic interpolation in strings
4. **Environment variables** - Runtime configuration

---

## Workflow Input Parameters

### subtree-push.yml Parameters

Configure in product repo workflow file:

```yaml
uses: org/github-actions/.github/workflows/subtree-push.yml@v1
with:
  # Required
  subtree_prefix: 'tools/playwright-shared'
  shared_repo: 'org/playwright-shared'
  
  # Optional
  shared_branch: 'main'
  branch_name_template: 'auto-sync/{repo_name}/{timestamp}'
  pr_title_template: 'Auto-sync from {repo}'
  pr_body_template: |
    Custom PR description
    Commits: {commit_list}
  filter_commits: true
  squash: true
```

### subtree-pull.yml Parameters

Configure in shared repo workflow or consumers.json:

```yaml
uses: org/github-actions/.github/workflows/subtree-pull.yml@v1
with:
  # Required
  subtree_prefix: 'tools/playwright-shared'
  shared_repo: 'org/playwright-shared'
  target_repo: 'org/product-repo'
  
  # Optional
  target_branch: 'main'
  branch_name_template: 'sync/shared/{timestamp}'
  pr_title_template: 'Sync shared automation'
  pr_body_template: 'Automated sync\n\n{commit_list}'
  debounce_seconds: 300
  enable_conflict_resolution: true
  auto_merge_if_passing: false
  squash: true
```

### conflict-resolver.yml Parameters

```yaml
uses: org/github-actions/.github/workflows/conflict-resolver.yml@v1
with:
  repo_path: './consumer-repo'
  resolution_mode: 'safe'  # or 'aggressive'
  ai_provider: 'anthropic'
  model: 'claude-sonnet-4-5'
  run_tests: true
  test_command: 'npm test'
```

---

## Consumer Registry Schema

**File**: `.github/consumers.json` in `playwright-shared` repo

### Full Example

```json
{
  "consumers": [
    {
      "repo": "org/product-repo-1",
      "subtree_path": "tools/playwright-shared",
      "target_branch": "main",
      "branch_name_template": "sync/shared/{date}",
      "pr_title_template": "chore: update shared playwright automation",
      "pr_body_template": "## Shared Update\n\n{commit_list}",
      "debounce_seconds": 300,
      "auto_merge": false,
      "conflict_resolution": {
        "enabled": true,
        "mode": "safe",
        "ai_provider": "anthropic",
        "model": "claude-sonnet-4-5",
        "run_tests": true,
        "test_command": "npm run test:e2e"
      },
      "labels": ["automated", "playwright-shared"],
      "reviewers": ["team-qa"],
      "assignees": ["qa-lead"]
    }
  ]
}
```

### Field Reference

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `repo` | string | ✓ | - | Target product repository (org/repo) |
| `subtree_path` | string | ✓ | - | Path where subtree is located |
| `target_branch` | string | ✗ | `main` | Base branch for PRs |
| `branch_name_template` | string | ✗ | `sync/shared/{timestamp}` | Custom branch naming |
| `pr_title_template` | string | ✗ | Generic title | Custom PR title |
| `pr_body_template` | string | ✗ | Generic body | Custom PR description |
| `debounce_seconds` | number | ✗ | `300` | Wait time to batch commits |
| `auto_merge` | boolean | ✗ | `false` | Auto-merge if CI passes |
| `conflict_resolution` | object | ✗ | See below | Conflict handling config |
| `labels` | array | ✗ | `[]` | Labels to add to PR |
| `reviewers` | array | ✗ | `[]` | GitHub teams/users to request review |
| `assignees` | array | ✗ | `[]` | GitHub users to assign |

### Conflict Resolution Config

```json
{
  "conflict_resolution": {
    "enabled": true,
    "mode": "safe",
    "ai_provider": "anthropic",
    "model": "claude-sonnet-4-5",
    "run_tests": true,
    "test_command": "npm test",
    "auto_commit_on_pass": false,
    "fallback_to_pr": true
  }
}
```

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `enabled` | boolean | `true` | Enable AI conflict resolution |
| `mode` | string | `safe` | `safe` (PR review) or `aggressive` (auto-commit) |
| `ai_provider` | string | `anthropic` | AI provider: anthropic, openai, github-copilot |
| `model` | string | `claude-sonnet-4-5` | AI model name |
| `run_tests` | boolean | `true` | Run tests after resolution |
| `test_command` | string | `npm test` | Command to run tests |
| `auto_commit_on_pass` | boolean | `false` | Auto-commit if tests pass (aggressive mode) |
| `fallback_to_pr` | boolean | `true` | Create PR if AI resolution fails |

---

## Template Variables

### Available Variables

Variables can be used in:
- `branch_name_template`
- `pr_title_template`
- `pr_body_template`

| Variable | Example Output | Description |
|----------|----------------|-------------|
| `{repo}` | `org/product-repo-1` | Full repository path |
| `{repo_name}` | `product-repo-1` | Repository name only |
| `{org}` | `org` | Organization name |
| `{sha}` | `a1b2c3d` | Short commit SHA (7 chars) |
| `{sha_full}` | `a1b2c3d4e5f6...` | Full commit SHA (40 chars) |
| `{timestamp}` | `1696723200` | Unix timestamp |
| `{date}` | `2025-10-07` | ISO date (YYYY-MM-DD) |
| `{datetime}` | `2025-10-07T14:30:00Z` | ISO datetime |
| `{time}` | `14:30:00` | Time (HH:MM:SS) |
| `{actor}` | `johndoe` | GitHub username who triggered |
| `{commit_list}` | `- fix: update...\n- feat: add...` | Bulleted list of commits |
| `{commit_count}` | `5` | Number of commits |
| `{files_changed}` | `12` | Number of files changed |

### Usage Examples

**Branch Names**:
```yaml
# Simple timestamp
branch_name_template: 'sync/{timestamp}'
# → sync/1696723200

# Date-based
branch_name_template: 'auto/{date}'
# → auto/2025-10-07

# Actor and SHA
branch_name_template: 'sync/by-{actor}-{sha}'
# → sync/by-johndoe-a1b2c3d

# Hierarchical with metadata
branch_name_template: 'automated/subtree/{repo_name}/{date}-{sha}'
# → automated/subtree/product-repo-1/2025-10-07-a1b2c3d
```

**PR Titles**:
```yaml
# Simple
pr_title_template: 'Sync from {repo_name}'
# → Sync from product-repo-1

# With emoji
pr_title_template: '🔄 Auto-sync from {repo_name}'

# Conventional commits
pr_title_template: 'chore(shared): sync {commit_count} commits from {repo_name}'
# → chore(shared): sync 3 commits from product-repo-1

# Detailed
pr_title_template: '[AUTO] {repo_name} → shared ({date})'
# → [AUTO] product-repo-1 → shared (2025-10-07)
```

**PR Bodies**:
```yaml
pr_body_template: |
  ## Automated Sync
  
  **Source Repository**: {repo}
  **Triggered By**: @{actor}
  **Date**: {datetime}
  **Commits**: {commit_count}
  **Files Changed**: {files_changed}
  
  ### Changes Included
  {commit_list}
  
  ---
  
  *This PR was automatically created by the subtree sync workflow.*
  *Review the changes and merge when ready.*
```

---

## Environment Variables

### Runtime Configuration

Override workflow defaults via environment variables:

**In product repo** workflow:
```yaml
env:
  SHARED_REMOTE: git@github.com:org/playwright-shared.git
  SUBTREE_PREFIX: tools/playwright-shared
  
jobs:
  sync:
    uses: org/github-actions/.github/workflows/subtree-push.yml@v1
    with:
      subtree_prefix: ${{ env.SUBTREE_PREFIX }}
      shared_repo: org/playwright-shared
```

**In manual script**:
```bash
# Override shared remote
SHARED_REMOTE=git@github.com:myorg/my-shared.git npm run sync:shared -- pull

# Or export for session
export SHARED_REMOTE=git@github.com:myorg/my-shared.git
npm run sync:shared -- push
```

---

## Per-Product Customization

### Example: Product A (Conservative)

```json
{
  "repo": "org/product-a",
  "subtree_path": "tools/playwright-shared",
  "branch_name_template": "chore/playwright-{date}",
  "debounce_seconds": 600,
  "auto_merge": false,
  "conflict_resolution": {
    "mode": "safe",
    "auto_commit_on_pass": false
  },
  "reviewers": ["team-qa", "tech-lead"],
  "labels": ["needs-review", "playwright"]
}
```

**Characteristics**:
- Long debounce (10 min) to batch more commits
- Manual merge required
- AI creates PR for review only
- Multiple reviewers required
- Clear labels for tracking

### Example: Product B (Aggressive)

```json
{
  "repo": "org/product-b",
  "subtree_path": "tools/playwright-shared",
  "branch_name_template": "auto/playwright-{sha}",
  "debounce_seconds": 180,
  "auto_merge": true,
  "conflict_resolution": {
    "mode": "aggressive",
    "auto_commit_on_pass": true,
    "test_command": "npm run test:e2e:fast"
  },
  "labels": ["automated"]
}
```

**Characteristics**:
- Short debounce (3 min) for faster updates
- Auto-merge if CI passes
- AI auto-commits if tests pass
- Fast test suite for quicker feedback
- Minimal oversight

### Example: Product C (Custom Path)

```json
{
  "repo": "org/product-c",
  "subtree_path": "e2e/shared-automation",
  "target_branch": "develop",
  "branch_name_template": "bot/e2e-sync-{timestamp}",
  "pr_title_template": "[BOT] E2E Shared Sync",
  "debounce_seconds": 300,
  "auto_merge": false
}
```

**Characteristics**:
- Non-standard subtree path
- Targets develop branch
- Custom bot-style naming
- Standard debounce

---

## Advanced Configuration

### Conditional Auto-Merge

Auto-merge only if specific conditions met:

```json
{
  "repo": "org/product-repo",
  "auto_merge": true,
  "auto_merge_conditions": {
    "require_all_checks_pass": true,
    "require_approval_count": 1,
    "require_specific_check": "e2e-tests",
    "require_no_conflicts": true
  }
}
```

### Multi-Path Subtrees

Product consuming multiple shared repos:

```json
{
  "consumers": [
    {
      "repo": "org/product-repo",
      "subtree_path": "tools/playwright-shared",
      "shared_repo_override": "org/playwright-shared"
    },
    {
      "repo": "org/product-repo",
      "subtree_path": "tools/api-helpers",
      "shared_repo_override": "org/api-shared"
    }
  ]
}
```

### Dynamic Configuration

Load config from product repo instead of shared:

```yaml
# In subtree-pull.yml
- name: Load product config
  run: |
    if [ -f .github/subtree-config.json ]; then
      # Use product's config override
      CONFIG=$(cat .github/subtree-config.json)
    else
      # Use default from consumers.json
      CONFIG=${{ matrix.consumer }}
    fi
```

---

## Configuration Best Practices

1. **Start Conservative**: Use safe mode, manual merge
2. **Gradually Automate**: Enable auto-merge after confidence
3. **Per-Product Tuning**: Customize debounce based on commit frequency
4. **Clear Naming**: Use descriptive branch/PR templates
5. **Meaningful Labels**: Tag PRs for easy filtering
6. **Appropriate Reviewers**: Assign right teams/people
7. **Test First**: Validate config in staging before production
8. **Document Changes**: Note any custom configuration in repo README
9. **Version Shared Workflows**: Pin to stable versions (`@v1`)
10. **Monitor Metrics**: Track success rates and adjust

---

## Migration from Defaults

### Step 1: Identify Current Behavior

```bash
# Check existing workflow configuration
cat .github/workflows/auto-sync-to-shared.yml

# Check consumer registry
cat .github/consumers.json
```

### Step 2: Customize Gradually

```json
// Week 1: Just branch naming
{
  "branch_name_template": "sync/{repo_name}/{date}"
}

// Week 2: Add PR customization
{
  "branch_name_template": "sync/{repo_name}/{date}",
  "pr_title_template": "chore: sync shared automation",
  "labels": ["automated", "playwright"]
}

// Week 3: Tune debounce
{
  "debounce_seconds": 600,
  // ... rest
}

// Week 4: Enable auto-merge (if ready)
{
  "auto_merge": true,
  // ... rest
}
```

### Step 3: Validate

- Monitor PR creation patterns
- Review AI resolution quality (if enabled)
- Check team feedback on noise levels
- Adjust debounce/filters as needed

---

## Troubleshooting Configuration

**PRs not created**:
- Check `branch_name_template` doesn't conflict with existing branches
- Verify `subtree_path` matches actual path
- Ensure `target_branch` exists in product repo

**Variables not interpolating**:
- Confirm variable names match exactly (case-sensitive)
- Check workflow version supports variable (upgrade if needed)
- Verify variable available in that context

**Auto-merge not working**:
- Check branch protection rules allow auto-merge
- Verify all required checks are passing
- Ensure PAT has sufficient permissions
- Review auto-merge conditions

**Conflicts always occurring**:
- Divergent changes in product vs shared
- Adjust debounce to allow manual syncs first
- Review conflict resolution mode
- May need manual resolution for one-time cleanup

