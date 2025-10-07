# Shared GitHub Actions

Reusable workflows and composite actions for git subtree automation.

## Repository: `github-actions`

Central repository containing parameterized workflows for subtree operations. Designed for reuse across any project, not just Playwright automation.

---

## Workflows

### 1. `subtree-push.yml`

Automates pushing subtree changes from consumer repo to shared repo.

**Location**: `.github/workflows/subtree-push.yml`

**Inputs**:

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `subtree_prefix` | string | ✓ | - | Path to subtree in consumer (e.g., `tools/playwright-shared`) |
| `shared_repo` | string | ✓ | - | Target shared repository (e.g., `org/playwright-shared`) |
| `shared_branch` | string | ✗ | `main` | Target branch in shared repo |
| `branch_name_template` | string | ✗ | `auto-sync/{repo_name}/{timestamp}` | Branch naming pattern |
| `pr_title_template` | string | ✗ | `Auto-sync from {repo}` | PR title pattern |
| `pr_body_template` | string | ✗ | See default | PR description pattern |
| `filter_commits` | boolean | ✗ | `true` | Only include commits affecting subtree |
| `squash` | boolean | ✗ | `true` | Squash commits during split |

**Secrets**:

| Secret | Required | Description |
|--------|----------|-------------|
| `GH_PAT` | ✓ | GitHub Personal Access Token with `repo` scope |

**Outputs**:

| Output | Description |
|--------|-------------|
| `pr_number` | Created PR number in shared repo |
| `pr_url` | URL to created PR |
| `branch_name` | Branch name in shared repo |

**Usage Example**:

```yaml
# .github/workflows/sync-to-shared.yml in product-repo
name: Sync to Shared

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
      branch_name_template: 'sync/{repo_name}/{date}-{sha}'
      pr_title_template: '🔄 Sync from {repo_name}'
      pr_body_template: |
        ## Automated Sync
        
        **Source**: {repo}
        **Commits**: {commit_count}
        **Actor**: @{actor}
        
        ### Changes
        {commit_list}
    secrets:
      GH_PAT: ${{ secrets.SUBTREE_SYNC_PAT }}
```

**Template Variables**:

- `{repo}` - Full repo path (org/repo-name)
- `{repo_name}` - Repository name only
- `{org}` - Organization name
- `{sha}` - Short commit SHA (7 chars)
- `{sha_full}` - Full commit SHA
- `{timestamp}` - Unix timestamp
- `{date}` - ISO date (YYYY-MM-DD)
- `{datetime}` - ISO datetime (YYYY-MM-DDTHH:MM:SS)
- `{actor}` - GitHub username
- `{commit_list}` - Bulleted list of commit messages
- `{commit_count}` - Number of commits

---

### 2. `subtree-pull.yml`

Automates pulling updates from shared repo to consumer repos.

**Location**: `.github/workflows/subtree-pull.yml`

**Inputs**:

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `subtree_prefix` | string | ✓ | - | Path to subtree in consumer |
| `shared_repo` | string | ✓ | - | Source shared repository |
| `shared_branch` | string | ✗ | `main` | Branch in shared repo to pull |
| `target_repo` | string | ✓ | - | Consumer repository to update |
| `target_branch` | string | ✗ | `main` | Base branch in consumer |
| `branch_name_template` | string | ✗ | `sync/shared/{timestamp}` | Branch naming pattern |
| `pr_title_template` | string | ✗ | `Sync shared automation` | PR title |
| `pr_body_template` | string | ✗ | See default | PR description |
| `debounce_seconds` | number | ✗ | `300` | Wait time to batch commits (5 min) |
| `enable_conflict_resolution` | boolean | ✗ | `true` | Enable AI conflict resolver |
| `auto_merge_if_passing` | boolean | ✗ | `false` | Auto-merge if CI green |
| `squash` | boolean | ✗ | `true` | Squash during pull |

**Secrets**:

| Secret | Required | Description |
|--------|----------|-------------|
| `GH_PAT` | ✓ | GitHub PAT with `repo` scope |
| `ANTHROPIC_API_KEY` | ✗ | For AI conflict resolution (if enabled) |

**Outputs**:

| Output | Description |
|--------|-------------|
| `pr_number` | Created PR number in consumer repo |
| `pr_url` | URL to created PR |
| `had_conflicts` | `true` if conflicts were resolved |
| `skipped` | `true` if debounce detected newer commits |

**Usage Example**:

```yaml
# .github/workflows/sync-to-consumers.yml in playwright-shared
name: Sync to Consumers

on:
  push:
    branches: [main]

jobs:
  load-consumers:
    runs-on: ubuntu-latest
    outputs:
      matrix: ${{ steps.set-matrix.outputs.matrix }}
    steps:
      - uses: actions/checkout@v4
      - id: set-matrix
        run: |
          CONSUMERS=$(cat .github/consumers.json | jq -c '.consumers')
          echo "matrix=$CONSUMERS" >> $GITHUB_OUTPUT
  
  sync:
    needs: load-consumers
    strategy:
      matrix:
        consumer: ${{ fromJson(needs.load-consumers.outputs.matrix) }}
    uses: org/github-actions/.github/workflows/subtree-pull.yml@v1
    with:
      subtree_prefix: ${{ matrix.consumer.subtree_path }}
      shared_repo: ${{ github.repository }}
      target_repo: ${{ matrix.consumer.repo }}
      branch_name_template: ${{ matrix.consumer.branch_name_template }}
      debounce_seconds: 300
      enable_conflict_resolution: true
      auto_merge_if_passing: ${{ matrix.consumer.auto_merge }}
    secrets:
      GH_PAT: ${{ secrets.SUBTREE_SYNC_PAT }}
      ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

---

### 3. `conflict-resolver.yml`

AI-assisted merge conflict resolution.

**Location**: `.github/workflows/conflict-resolver.yml`

**Inputs**:

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `repo_path` | string | ✓ | - | Path to cloned repo with conflicts |
| `resolution_mode` | string | ✗ | `safe` | `safe` (PR review) or `aggressive` (auto-commit) |
| `ai_provider` | string | ✗ | `anthropic` | `anthropic`, `openai`, or `github-copilot` |
| `model` | string | ✗ | `claude-sonnet-4-5` | AI model to use |
| `run_tests` | boolean | ✗ | `true` | Run tests after resolution (aggressive mode) |
| `test_command` | string | ✗ | `npm test` | Command to run tests |

**Secrets**:

| Secret | Required | Description |
|--------|----------|-------------|
| `ANTHROPIC_API_KEY` | ✗ | Required if provider=anthropic |
| `OPENAI_API_KEY` | ✗ | Required if provider=openai |
| `GH_COPILOT_TOKEN` | ✗ | Required if provider=github-copilot |

**Outputs**:

| Output | Description |
|--------|-------------|
| `resolved` | `true` if all conflicts resolved |
| `resolution_method` | `ai-auto` or `ai-assisted` |
| `tests_passed` | `true` if tests passed after resolution |

**Usage Example**:

```yaml
# Called from subtree-pull.yml when conflicts detected
- name: Resolve conflicts
  if: steps.pull.outputs.conflicts == 'true'
  uses: org/github-actions/.github/workflows/conflict-resolver.yml@v1
  with:
    repo_path: ./consumer-repo
    resolution_mode: safe  # Creates PR for review
    ai_provider: anthropic
    model: claude-sonnet-4-5
  secrets:
    ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

**AI Resolution Strategies**:

**Safe Mode** (default):
1. Detect conflicted files
2. For each file, call AI with conflict content
3. AI suggests resolution
4. Write resolved content to branch
5. Create PR with label `ai-resolved-conflicts`
6. Assign to team for review
7. Human approves and merges

**Aggressive Mode**:
1. Detect conflicted files
2. AI resolves conflicts
3. Run test suite
4. If tests pass: auto-commit and merge
5. If tests fail: fallback to safe mode (create PR)

---

### 4. `commit-filter.yml`

Detects if commits affect subtree path to reduce noise.

**Location**: `.github/workflows/commit-filter.yml`

**Inputs**:

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `subtree_prefix` | string | ✓ | - | Path to monitor |
| `ref_before` | string | ✗ | `${{ github.event.before }}` | SHA before push |
| `ref_after` | string | ✗ | `${{ github.sha }}` | SHA after push |

**Outputs**:

| Output | Description |
|--------|-------------|
| `has_changes` | `true` if subtree affected |
| `relevant_commits` | Space-separated list of SHAs |
| `commit_count` | Number of relevant commits |
| `changed_files` | List of files changed in subtree |

**Usage Example**:

```yaml
jobs:
  check:
    runs-on: ubuntu-latest
    outputs:
      has_changes: ${{ steps.filter.outputs.has_changes }}
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      
      - name: Filter commits
        id: filter
        uses: org/github-actions/.github/workflows/commit-filter.yml@v1
        with:
          subtree_prefix: 'tools/playwright-shared'
  
  sync:
    needs: check
    if: needs.check.outputs.has_changes == 'true'
    # ... rest of sync job
```

---

## Composite Actions

### `actions/filter-commits`

Bash-based commit filtering logic extracted for reuse.

**Inputs**:
- `subtree-prefix`: Path to check
- `ref-before`: Starting ref
- `ref-after`: Ending ref

**Outputs**:
- `has-changes`: Boolean
- `commit-list`: Filtered commits

**Usage**:
```yaml
- uses: org/github-actions/actions/filter-commits@v1
  with:
    subtree-prefix: 'tools/playwright-shared'
```

---

### `actions/split-subtree`

Performs `git subtree split` with error handling.

**Inputs**:
- `prefix`: Subtree path
- `branch`: Output branch name
- `squash`: Boolean (default: true)

**Outputs**:
- `branch-name`: Created branch
- `commit-sha`: Split commit SHA

---

### `actions/ai-resolve`

AI conflict resolution logic.

**Inputs**:
- `conflict-files`: Space-separated file paths
- `provider`: anthropic, openai, github-copilot
- `model`: Model name
- `mode`: safe or aggressive

**Outputs**:
- `resolved`: Boolean
- `resolution-summary`: Markdown summary

---

## Versioning

Workflows are versioned using Git tags:

```yaml
uses: org/github-actions/.github/workflows/subtree-push.yml@v1
uses: org/github-actions/.github/workflows/subtree-push.yml@v1.2
uses: org/github-actions/.github/workflows/subtree-push.yml@main  # latest, unstable
```

**Semantic Versioning**:
- `v1.x.x` - Major version 1
- Breaking changes increment major version
- New features increment minor version
- Bug fixes increment patch version

---

## Best Practices

1. **Pin to major version**: `@v1` for stability with updates
2. **Test in staging**: Use `@main` in non-production first
3. **Customize templates**: Override branch names per project needs
4. **Monitor workflows**: Set up alerts for failure rates
5. **Review AI resolutions**: Always use safe mode initially
6. **Gradual rollout**: Enable aggressive mode only after confidence
7. **Document usage**: Add comments explaining workflow parameters

---

## Troubleshooting

**Workflow not triggering**:
- Check `paths` filter matches your subtree prefix
- Verify `GH_PAT` has correct permissions
- Ensure workflow file is on target branch

**PR creation fails**:
- Verify `GH_PAT` has access to both repos
- Check branch protection rules
- Ensure unique branch names (use `{timestamp}`)

**AI resolution fails**:
- Verify API key is set correctly
- Check rate limits on AI provider
- Review conflict complexity (may need human)

**Debounce skipping updates**:
- Adjust `debounce_seconds` for your cadence
- Check for rapid commit patterns
- Review workflow run logs

