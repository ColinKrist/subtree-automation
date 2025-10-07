# Conflict Resolution

AI-assisted merge conflict handling for automated subtree syncs.

---

## Overview

When shared automation updates conflict with product changes, the system automatically invokes AI to resolve conflicts intelligently.

**Two Modes**:
1. **Safe Mode** (default): AI suggests resolution → creates PR for review
2. **Aggressive Mode**: AI resolves → runs tests → auto-commits if pass

---

## How Conflicts Occur

### Scenario 1: Simultaneous Edits

**Shared repo**:
```typescript
// shared: LoginPage.ts
async login(username: string, password: string) {
  await this.page.fill('#username-input', username)  // Changed selector
  await this.page.fill('#password-input', password)  // Changed selector
  await this.page.click('button[type=submit]')
}
```

**Product repo** (before sync):
```typescript
// product: tools/playwright-shared/src/pages/LoginPage.ts
async login(username: string, password: string) {
  await this.page.fill('#username', username)
  await this.page.fill('#password', password)
  await this.page.click('#login-button')  // Changed click selector
}
```

**Conflict**:
```
<< HEAD (product)
  await this.page.click('#login-button')
=======
  await this.page.click('button[type=submit]')
>> shared
```

### Scenario 2: Refactoring Divergence

Product refactored method while shared added new method in same area.

### Scenario 3: Merge Strategy Differences

Different line ending handling or whitespace changes.

---

## Safe Mode (Recommended)

### Workflow

```mermaid
sequenceDiagram
  participant S as Shared Repo
  participant GHA as GitHub Actions
  participant AI as Claude AI
  participant P as Product Repo
  participant Dev as Developer
  
  S->>GHA: Sync to product triggered
  GHA->>P: git subtree pull
  P->>GHA: Conflict detected!
  
  GHA->>AI: Send conflicted files
  AI->>AI: Analyze conflicts<br/>Generate resolution
  AI->>GHA: Return resolved content
  
  GHA->>P: Create branch with resolution
  GHA->>P: Create PR<br/>Label: "ai-resolved-conflicts"
  GHA->>Dev: Assign PR for review
  
  Dev->>P: Review AI resolution
  Dev->>P: Approve & merge
```

### Configuration

**In consumers.json**:
```json
{
  "repo": "org/product-repo",
  "conflict_resolution": {
    "enabled": true,
    "mode": "safe",
    "ai_provider": "anthropic",
    "model": "claude-sonnet-4-5"
  }
}
```

### AI Resolution Process

1. **Extract conflict markers**:
   ```bash
   CONFLICT_FILES=$(git diff --name-only --diff-filter=U)
   ```

2. **For each conflicted file**:
   - Read full file content with conflict markers
   - Send to Claude API with context:
     ```
     You are resolving a git merge conflict in a Playwright Page Object.
     
     Context: This file is shared across multiple products via git subtree.
     The conflict arose from simultaneous changes in shared repo and product repo.
     
     Conflicted file: LoginPage.ts
     
     [file content with <<<<<<< markers]
     
     Task: Intelligently resolve this conflict by:
     1. Preserving functional improvements from both sides
     2. Maintaining consistent code style
     3. Keeping both feature additions if compatible
     4. Choosing the most robust implementation if alternatives
     
     Return only the resolved file content without conflict markers.
     ```

3. **Write resolved content**:
   ```bash
   echo "$AI_RESPONSE" > $file
   ```

4. **Create PR**:
   ```bash
   git add .
   git commit -m "chore: AI-resolved conflicts from shared sync"
   git push origin $BRANCH_NAME
   
   gh pr create \
     --title "⚠️ Sync shared (AI-resolved conflicts)" \
     --body "AI attempted conflict resolution. Review carefully before merging." \
     --label "ai-resolved-conflicts" \
     --label "needs-review"
   ```

### Reviewing AI Resolutions

**PR includes**:
- Clear label: `ai-resolved-conflicts`
- Comment explaining conflict context
- Link to original conflicted files
- AI resolution diff

**Developer checklist**:
- [ ] Understand what changed in shared repo
- [ ] Understand what changed in product repo
- [ ] Verify AI kept both improvements
- [ ] Check for logic errors
- [ ] Run tests locally
- [ ] Approve or request changes

---

## Aggressive Mode

### Workflow

```mermaid
sequenceDiagram
  participant S as Shared Repo
  participant GHA as GitHub Actions
  participant AI as Claude AI
  participant P as Product Repo
  participant CI as CI Tests
  
  S->>GHA: Sync to product triggered
  GHA->>P: git subtree pull
  P->>GHA: Conflict detected!
  
  GHA->>AI: Send conflicted files
  AI->>AI: Analyze & resolve
  AI->>GHA: Return resolution
  
  GHA->>P: Apply resolution
  GHA->>CI: Run test suite
  
  alt Tests pass
    CI->>GHA: ✓ All tests passed
    GHA->>P: Auto-commit to main
    GHA->>GHA: Done (no PR)
  else Tests fail
    CI->>GHA: ✗ Tests failed
    GHA->>P: Fallback: Create PR
    GHA->>GHA: Assign for manual review
  end
```

### Configuration

**In consumers.json**:
```json
{
  "repo": "org/product-repo",
  "conflict_resolution": {
    "enabled": true,
    "mode": "aggressive",
    "ai_provider": "anthropic",
    "model": "claude-sonnet-4-5",
    "run_tests": true,
    "test_command": "npm run test:e2e",
    "auto_commit_on_pass": true,
    "fallback_to_pr": true
  }
}
```

### Implementation

```yaml
- name: AI resolution (aggressive)
  id: resolve
  run: |
    # Resolve conflicts with AI (same as safe mode)
    # ... AI resolution code ...
    
    echo "resolved=true" >> $GITHUB_OUTPUT

- name: Run tests
  if: steps.resolve.outputs.resolved == 'true'
  id: tests
  run: |
    ${{ matrix.consumer.conflict_resolution.test_command }}
    echo "passed=true" >> $GITHUB_OUTPUT
  continue-on-error: true

- name: Auto-commit if tests pass
  if: steps.tests.outputs.passed == 'true'
  run: |
    git add .
    git commit -m "chore: auto-resolved conflicts (tests passed)"
    git push origin main

- name: Fallback to PR if tests fail
  if: steps.tests.outputs.passed != 'true'
  run: |
    git checkout -b conflict-resolution-$(date +%s)
    git push origin HEAD
    gh pr create --title "⚠️ Sync shared (AI resolution, tests failed)" ...
```

### When to Use

**Aggressive mode appropriate for**:
- High-confidence AI resolutions
- Comprehensive test suites
- Low-risk changes (e.g., formatting, comments)
- Products with fast rollback capabilities

**Avoid aggressive mode for**:
- Critical production systems
- Insufficient test coverage
- Complex business logic conflicts
- Regulatory compliance requirements

---

## AI Providers

### Anthropic Claude (Recommended)

**Model**: `claude-sonnet-4-5` (or `claude-opus-4`)

**Strengths**:
- Excellent code understanding
- Follows instructions precisely
- Handles complex merge scenarios
- Good at preserving both changes

**Setup**:
```json
{
  "ai_provider": "anthropic",
  "model": "claude-sonnet-4-5"
}
```

**Secret**: `ANTHROPIC_API_KEY`

### OpenAI

**Model**: `gpt-4` or `gpt-4-turbo`

**Strengths**:
- Widely available
- Good general reasoning
- Fast inference

**Setup**:
```json
{
  "ai_provider": "openai",
  "model": "gpt-4-turbo"
}
```

**Secret**: `OPENAI_API_KEY`

### GitHub Copilot (Future)

**Status**: Experimental (when available)

**Strengths**:
- Native GitHub integration
- No external API needed
- Context from repository

**Setup**:
```json
{
  "ai_provider": "github-copilot",
  "model": "copilot"
}
```

---

## Conflict Scenarios & AI Strategies

### Scenario 1: Simple Selector Change

**Conflict**:
```typescript
<< HEAD
await this.page.click('#old-button')
=======
await this.page.click('#new-button')
>> shared
```

**AI Strategy**: Choose newer selector from shared (assume shared has better knowledge)

**Resolution**:
```typescript
await this.page.click('#new-button')
```

### Scenario 2: Both Sides Add Lines

**Conflict**:
```typescript
<< HEAD
async login(user: string, pass: string) {
  await this.page.fill('#username', user)
  await this.page.fill('#password', pass)
  await this.enableMFA()  // Product added
  await this.page.click('#submit')
}
=======
async login(user: string, pass: string) {
  await this.logger.log('Login attempt')  // Shared added
  await this.page.fill('#username', user)
  await this.page.fill('#password', pass)
  await this.page.click('#submit')
}
>> shared
```

**AI Strategy**: Merge both additions

**Resolution**:
```typescript
async login(user: string, pass: string) {
  await this.logger.log('Login attempt')  // From shared
  await this.page.fill('#username', user)
  await this.page.fill('#password', pass)
  await this.enableMFA()  // From product
  await this.page.click('#submit')
}
```

### Scenario 3: Refactor vs Enhancement

**Conflict**: Shared refactored method name, product added functionality

**AI Strategy**: Keep shared's refactor, migrate product's enhancement

**Resolution**: Renamed method with product's additions

### Scenario 4: Incompatible Changes

**Conflict**: Shared changed method signature, product added calls with old signature

**AI Strategy**: 
1. Accept shared's signature (breaking change needed)
2. Add comment flagging product code that needs update
3. In PR description, list files needing manual fix

**Resolution**: Partial AI fix + manual follow-up tasks

---

## Monitoring AI Performance

### Metrics to Track

1. **Resolution Success Rate**:
   - % of conflicts AI resolves without human intervention
   - Target: >80% in safe mode

2. **Test Pass Rate**:
   - % of AI resolutions that pass tests (aggressive mode)
   - Target: >95%

3. **Human Override Rate**:
   - % of AI resolutions rejected by reviewers
   - Target: <10%

4. **Time to Resolution**:
   - Time from conflict to merged PR
   - Target: <2 hours (safe mode)

### Quality Checks

```yaml
# Add to workflow for monitoring
- name: Log AI resolution metrics
  if: steps.resolve.outputs.resolved == 'true'
  run: |
    echo "AI_RESOLUTION_SUCCESS=true" >> metrics.log
    echo "AI_RESOLUTION_TIME=$SECONDS" >> metrics.log
    echo "CONFLICT_FILES=${{ steps.conflicts.outputs.file_count }}" >> metrics.log
    
    # Send to monitoring service
    curl -X POST ${{ secrets.METRICS_ENDPOINT }} \
      -d @metrics.log
```

---

## Manual Override

### When to Intervene

- AI resolution looks incorrect
- Complex business logic conflict
- Regulatory/compliance concerns
- Test failures after AI resolution

### Process

1. **Identify conflict PR** (labeled `ai-resolved-conflicts`)

2. **Checkout branch locally**:
   ```bash
   gh pr checkout 123
   ```

3. **Review AI resolution**:
   ```bash
   git log -1 --stat  # See what AI changed
   git show HEAD      # See full diff
   ```

4. **Make manual corrections**:
   ```bash
   vim tools/playwright-shared/src/pages/LoginPage.ts
   git add .
   git commit -m "fix: manual correction to AI resolution"
   ```

5. **Push and merge**:
   ```bash
   git push
   gh pr merge --squash
   ```

---

## Fallback Strategies

### Level 1: AI Resolution (Safe Mode)
Try AI resolution → Create PR for review

### Level 2: AI Resolution (Aggressive Mode)
AI resolve → Run tests → Auto-commit if pass

### Level 3: Human Required
Complex conflict → Skip AI → Create PR with conflict markers → Assign expert

### Configuration

```json
{
  "conflict_resolution": {
    "enabled": true,
    "mode": "safe",
    "fallback_strategy": "human_required",
    "complexity_threshold": "high"
  }
}
```

**Complexity Detection**:
- Count of conflict markers (>10 = high)
- Number of files (>5 = high)
- Critical files (e.g., config files)

---

## Best Practices

1. **Start with safe mode** - Build confidence first
2. **Monitor AI quality** - Track resolution success rates
3. **Test coverage** - Ensure comprehensive tests before aggressive mode
4. **Review regularly** - Periodically audit AI resolutions
5. **Document patterns** - Note common conflict types for AI prompt improvement
6. **Train team** - Ensure reviewers understand AI limitations
7. **Gradual rollout** - Enable per-product based on readiness
8. **Fallback ready** - Always have manual override process
9. **Iterate prompts** - Improve AI instructions based on outcomes
10. **Set expectations** - AI assists, humans decide

---

## Troubleshooting

### AI Always Chooses One Side

**Problem**: AI consistently picks shared or product version

**Solution**: Improve prompt with directive to merge both sides when possible

### Tests Fail After Resolution

**Problem**: AI resolution breaks tests

**Solution**: 
- Improve test coverage to catch issues
- Use safe mode with manual review
- Add context to AI prompt about test requirements

### Conflicts Not Detected

**Problem**: Merge succeeds but incorrect code

**Solution**: Not a conflict, but a semantic issue. Requires better tests.

### API Rate Limits

**Problem**: Too many conflict resolutions hitting API limits

**Solution**:
- Batch conflicts (resolve multiple files in one API call)
- Implement caching for similar conflicts
- Upgrade API tier

---

## Future Enhancements

- **Learning from human edits**: Track manual corrections to AI resolutions
- **Conflict prediction**: Detect potential conflicts before they occur
- **Context-aware resolution**: Use repository history for better decisions
- **Multi-step resolution**: Ask AI follow-up questions for complex conflicts
- **Confidence scoring**: AI reports confidence level for each resolution

