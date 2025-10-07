# CI/CD Integration

## Shared Repo CI

### .github/workflows/ci.yml

```yaml
name: Playwright Shared Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright browsers
        run: npx playwright install --with-deps
      
      - name: Run tests
        run: npm test
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30

  lint:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      
      - run: npm ci
      - run: npm run lint
```

## Product Repo CI

### .github/workflows/e2e.yml

```yaml
name: E2E Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        browser: [chromium, firefox, webkit]
    
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright
        run: npx playwright install --with-deps ${{ matrix.browser }}
      
      - name: Run E2E tests
        run: npx playwright test --project=${{ matrix.browser }}
        env:
          BASE_URL: ${{ secrets.STAGING_URL }}
      
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report-${{ matrix.browser }}
          path: playwright-report/
```

## Auto-sync Shared Updates (Optional)

### .github/workflows/sync-shared.yml

```yaml
name: Sync Shared Automation

on:
  schedule:
    - cron: '0 2 * * 1'  # Weekly on Monday 2am
  workflow_dispatch:

jobs:
  sync:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
          token: ${{ secrets.GH_PAT }}
      
      - name: Configure git
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
      
      - name: Add shared remote
        run: |
          git remote add shared https://github.com/org/playwright-shared.git || true
          git fetch shared
      
      - name: Sync shared subtree
        run: |
          git subtree pull --prefix=tools/playwright-shared shared main --squash -m "chore: sync shared automation"
        continue-on-error: true
      
      - name: Create PR if changes
        uses: peter-evans/create-pull-request@v5
        with:
          token: ${{ secrets.GH_PAT }}
          commit-message: "chore: sync shared automation"
          title: "chore: sync shared Playwright automation"
          body: |
            Automated sync from playwright-shared main branch.
            
            Review changes and merge if tests pass.
          branch: chore/sync-shared
```

## PR from Product to Shared

### .github/workflows/push-to-shared.yml

```yaml
name: Push Changes to Shared

on:
  workflow_dispatch:
    inputs:
      branch_name:
        description: 'Branch name for shared repo'
        required: true
        default: 'feature/from-product'

jobs:
  push-to-shared:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
          token: ${{ secrets.GH_PAT }}
      
      - name: Configure git
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
      
      - name: Add shared remote
        run: |
          git remote add shared https://github.com/org/playwright-shared.git
          git fetch shared
      
      - name: Split and push subtree
        run: |
          git subtree split --prefix=tools/playwright-shared -b temp-split
          git push shared temp-split:refs/heads/${{ github.event.inputs.branch_name }}
          git branch -D temp-split
      
      - name: Create PR in shared repo
        uses: actions/github-script@v7
        with:
          github-token: ${{ secrets.GH_PAT }}
          script: |
            await github.rest.pulls.create({
              owner: 'org',
              repo: 'playwright-shared',
              title: 'Changes from product-repo',
              head: '${{ github.event.inputs.branch_name }}',
              base: 'main',
              body: 'Automated PR from product-repo\n\nTriggered by: ${{ github.actor }}'
            })
```

## Required Secrets

- `GH_PAT` - GitHub Personal Access Token with `repo` scope for cross-repo operations

## Notifications

### Slack notification on test failure

```yaml
- name: Notify Slack on failure
  if: failure()
  uses: slackapi/slack-github-action@v1
  with:
    webhook: ${{ secrets.SLACK_WEBHOOK }}
    payload: |
      {
        "text": "E2E tests failed in ${{ github.repository }}",
        "blocks": [
          {
            "type": "section",
            "text": {
              "type": "mrkdwn",
              "text": "❌ E2E Tests Failed\n*Repo:* ${{ github.repository }}\n*Branch:* ${{ github.ref }}\n*Run:* <${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}|View>"
            }
          }
        ]
      }
```

## Best Practices

- Run shared tests on every PR to shared repo
- Run product E2E tests on every PR to product repo
- Cache dependencies and Playwright browsers
- Matrix test across browsers
- Upload reports as artifacts
- Use scheduled workflows for auto-sync (off-peak hours)
- Require CI passing before merge

