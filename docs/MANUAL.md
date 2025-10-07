# Manual Operations

Bash script reference for manual subtree operations.

---

## Script Location

`tools/playwright-shared/scripts/sync.sh`

Distributed to product repos via subtree. Lives in shared repo, copied automatically.

---

## Script Content

```bash
#!/bin/bash
set -e

OPERATION=$1
SHARED_REMOTE="${SHARED_REMOTE:-git@github.com:org/playwright-shared.git}"
SUBTREE_PREFIX="tools/playwright-shared"

usage() {
  cat << EOF
Usage: $0 [push|pull|setup]

Operations:
  setup  - Add shared remote and initial subtree
  pull   - Pull latest changes from shared repo
  push   - Push local subtree changes to shared repo (creates PR branch)

Environment Variables:
  SHARED_REMOTE - URL of shared repo (default: $SHARED_REMOTE)

Examples:
  $0 setup
  $0 pull
  $0 push
  SHARED_REMOTE=git@github.com:myorg/my-shared.git $0 setup
EOF
  exit 1
}

setup() {
  echo "Setting up shared subtree..."
  git remote add shared "$SHARED_REMOTE" 2>/dev/null || echo "Remote 'shared' already exists"
  git fetch shared
  git subtree add --prefix="$SUBTREE_PREFIX" shared main --squash
  echo "✓ Setup complete"
}

pull() {
  echo "Pulling updates from shared..."
  git fetch shared
  git subtree pull --prefix="$SUBTREE_PREFIX" shared main --squash
  echo "✓ Pull complete"
}

push() {
  echo "Pushing subtree changes to shared..."
  BRANCH_NAME="manual-sync/$(git config user.name | tr ' ' '-' | tr '[:upper:]' '[:lower:]')/$(date +%s)"
  
  echo "Creating split branch..."
  git subtree split --prefix="$SUBTREE_PREFIX" --squash -b temp-split
  
  echo "Pushing to shared repo..."
  git push shared temp-split:refs/heads/"$BRANCH_NAME"
  
  echo "Cleaning up..."
  git branch -D temp-split
  
  echo "✓ Pushed to branch: $BRANCH_NAME"
  echo ""
  echo "Next steps:"
  echo "1. Go to shared repo: $SHARED_REMOTE"
  echo "2. Create PR from branch: $BRANCH_NAME"
}

case "$OPERATION" in
  setup) setup ;;
  pull) pull ;;
  push) push ;;
  *) usage ;;
esac
```

---

## NPM Integration

**package.json**:
```json
{
  "scripts": {
    "sync:shared": "bash tools/playwright-shared/scripts/sync.sh"
  }
}
```

---

## Operations

### Setup (One-time)

**Command**:
```bash
npm run sync:shared -- setup
```

**What it does**:
1. Adds `shared` remote pointing to playwright-shared repo
2. Fetches shared repo content
3. Adds subtree at `tools/playwright-shared/`
4. Squashes shared history into single commit

**When to use**:
- First time setting up product repo
- After cloning existing product repo (if subtree not included)

**Output**:
```
Setting up shared subtree...
Fetching shared repository...
Adding subtree at tools/playwright-shared/...
✓ Setup complete
```

---

### Pull (Rare)

**Command**:
```bash
npm run sync:shared -- pull
```

**What it does**:
1. Fetches latest from shared repo
2. Merges changes into `tools/playwright-shared/`
3. Squashes commits

**When to use**:
- Automation failed (rare)
- Want immediate update (not waiting for auto-PR)
- Testing shared changes locally

**Output**:
```
Pulling updates from shared...
Fetching shared main branch...
Merging into tools/playwright-shared/...
✓ Pull complete
```

**Conflicts**:
If conflicts occur:
```bash
# Resolve conflicts in tools/playwright-shared/
vim tools/playwright-shared/src/pages/LoginPage.ts

# Complete merge
git add tools/playwright-shared/
git commit
git push
```

---

### Push (Rare)

**Command**:
```bash
npm run sync:shared -- push
```

**What it does**:
1. Splits subtree into temporary branch
2. Pushes to shared repo as feature branch
3. Prints branch name for PR creation
4. Cleans up local temporary branch

**When to use**:
- Automation failed (rare)
- Urgent hotfix needed
- Testing push flow

**Output**:
```
Pushing subtree changes to shared...
Creating split branch...
Pushing to shared repo...
Cleaning up...
✓ Pushed to branch: manual-sync/john-doe/1696723200

Next steps:
1. Go to shared repo: git@github.com:org/playwright-shared.git
2. Create PR from branch: manual-sync/john-doe/1696723200
```

**Next step**: Manually create PR in shared repo from that branch

---

## Environment Variables

### SHARED_REMOTE

Override default shared repository URL.

**Usage**:
```bash
# One-time override
SHARED_REMOTE=git@github.com:myorg/custom-shared.git npm run sync:shared -- setup

# Session-wide override
export SHARED_REMOTE=git@github.com:myorg/custom-shared.git
npm run sync:shared -- pull
npm run sync:shared -- push
```

**When to use**:
- Testing with fork of shared repo
- Multiple shared repos in organization
- Custom deployment scenarios

---

## Troubleshooting

### Remote 'shared' already exists

**Error**:
```
fatal: remote shared already exists
```

**Cause**: `setup` run multiple times

**Solution**: Ignore warning (script continues) or remove remote first:
```bash
git remote remove shared
npm run sync:shared -- setup
```

---

### Authentication failed

**Error**:
```
fatal: Authentication failed for 'https://github.com/org/playwright-shared.git'
```

**Cause**: SSH key or PAT not configured

**Solution**:
- Ensure SSH key added to GitHub account
- Or use HTTPS with PAT:
  ```bash
  SHARED_REMOTE=https://<PAT>@github.com/org/playwright-shared.git npm run sync:shared -- pull
  ```

---

### Conflicts during pull

**Error**:
```
CONFLICT (content): Merge conflict in tools/playwright-shared/src/pages/LoginPage.ts
```

**Cause**: Product and shared both modified same file

**Solution**:
1. Resolve conflicts manually:
   ```bash
   vim tools/playwright-shared/src/pages/LoginPage.ts
   # Remove conflict markers, keep desired changes
   ```

2. Complete merge:
   ```bash
   git add tools/playwright-shared/
   git commit -m "chore: resolved conflicts from shared sync"
   git push
   ```

---

### Push creates empty PR

**Error**: Branch created but no changes in PR

**Cause**: No actual changes in subtree path

**Solution**: Verify changes exist:
```bash
git log --oneline -- tools/playwright-shared/
# Should show commits touching subtree
```

---

## Best Practices

1. **Prefer automation** - Manual operations only when automation fails
2. **Pull before push** - Ensure synchronized before pushing changes
3. **Descriptive commits** - Clear messages help when creating PR manually
4. **Test locally** - Run tests before manual push
5. **Communicate** - Notify team when doing manual operations
6. **Document reason** - Note why manual operation was needed (for process improvement)

---

## Script Customization

### Custom Subtree Path

Edit script to use different path:

```bash
# Change this line
SUBTREE_PREFIX="tools/playwright-shared"

# To
SUBTREE_PREFIX="e2e/shared-automation"
```

### Custom Branch Naming

Edit `push()` function:

```bash
# Change this line
BRANCH_NAME="manual-sync/$(git config user.name | tr ' ' '-' | tr '[:upper:]' '[:lower:]')/$(date +%s)"

# To
BRANCH_NAME="hotfix/$(date +%Y%m%d)-$(git rev-parse --short HEAD)"
```

### Additional Operations

Add custom operations:

```bash
status() {
  echo "Checking subtree status..."
  git log --oneline --graph -- "$SUBTREE_PREFIX" | head -n 20
  echo ""
  git diff shared/main -- "$SUBTREE_PREFIX"
}

# Add to case statement
case "$OPERATION" in
  setup) setup ;;
  pull) pull ;;
  push) push ;;
  status) status ;;  # New operation
  *) usage ;;
esac
```

Usage:
```bash
npm run sync:shared -- status
```

---

## When Automation Fails

### Scenario 1: Workflow Disabled

**Symptom**: PRs not being created automatically

**Check**:
```bash
# Verify workflow file exists
cat .github/workflows/auto-sync-to-shared.yml

# Check workflow runs
gh workflow list
gh run list --workflow=auto-sync-to-shared.yml
```

**Manual workaround**:
```bash
npm run sync:shared -- push
# Then manually create PR
```

### Scenario 2: Secrets Missing

**Symptom**: Workflow runs but fails with auth error

**Check**: Verify `SUBTREE_SYNC_PAT` secret exists in repo settings

**Manual workaround**: Use script with your credentials

### Scenario 3: Conflict Blocker

**Symptom**: Automated pull creates conflicted PR that sits unmerged

**Manual workaround**:
```bash
# Pull manually to resolve locally
npm run sync:shared -- pull
# Resolve conflicts
# Push resolution
```

---

## Integration with Git Workflow

### Feature Branch Workflow

```bash
# Create feature branch
git checkout -b feature/new-test

# Edit shared code
vim tools/playwright-shared/src/pages/LoginPage.ts

# Commit to feature branch
git add .
git commit -m "feat: add new login method"

# Merge to main (triggers automation)
git checkout main
git merge feature/new-test
git push
# → Automation creates PR in shared repo
```

### Hotfix Workflow

```bash
# Urgent fix needed in shared code
git checkout -b hotfix/login-selector

# Fix
vim tools/playwright-shared/src/pages/LoginPage.ts
git add .
git commit -m "fix: critical login selector"

# Manual push for speed
npm run sync:shared -- push

# Create PR immediately in shared repo
# Merge after review

# Pull back to sync
npm run sync:shared -- pull
```

---

## Monitoring Script Usage

### Log Script Executions

Add logging to script:

```bash
# At top of script
LOG_FILE="${LOG_FILE:-/tmp/subtree-sync.log}"

log() {
  echo "$(date -Iseconds) [$OPERATION] $1" >> "$LOG_FILE"
}

# In each function
setup() {
  log "Starting setup"
  # ... existing code ...
  log "Setup completed successfully"
}
```

### Audit Trail

```bash
# View recent manual operations
cat /tmp/subtree-sync.log

# Count operations by type
cat /tmp/subtree-sync.log | cut -d' ' -f3 | sort | uniq -c
```

This helps identify:
- How often manual operations are needed
- Which operations are most common
- When automation is failing

