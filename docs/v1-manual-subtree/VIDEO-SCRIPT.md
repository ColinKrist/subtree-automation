# Demo Video Script

**Target Duration**: 12-15 minutes  
**Format**: Screen recording with narration  
**Audience**: Engineering teams, tech leads

---

## Chapter 1: Problem (2 min)

### Visual
- Show 3 product repos side-by-side
- Highlight identical LoginPage.ts in each
- Show version drift (different selectors)

### Narration
```
"Organizations with multiple products face a common problem: duplicated test automation.

Here we see three product repos, each with their own version of LoginPage. 
They started identical but have drifted over time.

When the login UI changes, every team must update their version separately.
This doesn't scale."
```

### Commands
```bash
# Terminal 1: product-a
cat tests/pages/LoginPage.ts

# Terminal 2: product-b
cat tests/pages/LoginPage.ts

# Terminal 3: product-c
cat tests/pages/LoginPage.ts
```

---

## Chapter 2: Solution Architecture (2 min)

### Visual
- Show architecture diagram (Mermaid from ARCHITECTURE.md)
- Highlight shared repo → product repos flow
- Show bidirectional sync arrows

### Narration
```
"The solution: a shared Playwright automation repository using Git subtree.

One canonical source for page objects and utilities.
Products pull updates on their schedule.
Products can contribute improvements back via PRs.

This isn't a package or library - it's source code that lives alongside your tests."
```

### Show Files
- Navigate through `playwright-shared` structure
- Show `src/pages/`, `src/fixtures/`, `src/utils/`

---

## Chapter 3: Setup (2 min)

### Visual
- Clone product-repo
- Run setup commands
- Show subtree being added

### Narration
```
"Setup is straightforward. We add the shared repo as a Git remote,
then use git subtree add to pull it into our tools directory."
```

### Commands
```bash
# Clone product repo
git clone git@github.com:org/product-repo.git
cd product-repo

# Add shared automation
git remote add shared git@github.com:org/playwright-shared.git
git fetch shared
git subtree add --prefix=tools/playwright-shared shared main --squash

# Verify
ls -la tools/playwright-shared/
cat tools/playwright-shared/src/pages/LoginPage.ts
```

---

## Chapter 4: Using Shared POMs (2 min)

### Visual
- Create new test file
- Import LoginPage from tools/playwright-shared
- Run test and show it passing

### Narration
```
"Now we write product tests that import shared page objects.
The import path points to our subtree.
When we run tests, everything works as if the code were local."
```

### Commands
```bash
# Create test
cat > tests/e2e/login.spec.ts << 'EOF'
import { test, expect } from '@playwright/test'
import { LoginPage } from '../../tools/playwright-shared/src/pages/LoginPage'

test('user can login', async ({ page }) => {
  const login = new LoginPage(page)
  await login.goto()
  await login.login('user@test.com', 'password')
  await expect(page).toHaveURL('/dashboard')
})
EOF

# Run test
npm run test:e2e
```

---

## Chapter 5: Pull Updates (1 min)

### Visual
- Show commit in shared repo
- Pull update into product repo
- Show file updated locally

### Narration
```
"When the shared repo is updated - let's say a selector changed -
we pull the update using git subtree pull.
Our local copy is updated with the latest changes."
```

### Commands
```bash
# In shared repo: make a change and commit
cd ../playwright-shared
echo "// Updated selector" >> src/pages/LoginPage.ts
git commit -am "fix: update login selector for new UI"
git push

# Back in product repo: pull update
cd ../product-repo
git fetch shared
git subtree pull --prefix=tools/playwright-shared shared main --squash
git push
```

---

## Chapter 6: Contribute Back (3 min)

### Visual
- Edit shared code in product repo
- Test the change
- Run subtree split
- Push branch to shared repo
- Open PR in GitHub UI
- Show CI running

### Narration
```
"Now the powerful part: contributing improvements back.

We discover a bug in the shared LoginPage while working on our product.
We fix it directly in tools/playwright-shared.

Using git subtree split, we extract just the shared code changes
and push them to a feature branch in the shared repo.

We open a PR, CI runs, team reviews, and it's merged.

Finally, we pull the merged changes back. Full circle."
```

### Commands
```bash
# Fix bug in shared code
vim tools/playwright-shared/src/pages/LoginPage.ts
# (show edit: fix selector)

# Test locally
cd tools/playwright-shared && npm test && cd ../..

# Commit in product repo
git add tools/playwright-shared/
git commit -m "fix: LoginPage shadow DOM selector"

# Split and push
git subtree split --prefix=tools/playwright-shared -b shared-split
git push shared shared-split:refs/heads/fix/login-selector
git branch -D shared-split
```

### GitHub UI
- Open PR: `fix/login-selector` → `main`
- Show CI passing
- Merge PR

### Commands (continued)
```bash
# Pull merged changes back
git fetch shared
git subtree pull --prefix=tools/playwright-shared shared main --squash
```

---

## Chapter 7: Scale Impact (2 min)

### Visual
- Show 5 product repos
- Show all using same LoginPage (via `git log`)
- Show metrics:
  - 1 source of truth
  - 5 products using it
  - 70% reduction in duplicated code

### Narration
```
"This approach scales. We now have five product repos using the same shared automation.

One fix in the shared repo benefits all products.
Any product can contribute improvements.
Teams maintain autonomy over when they sync.

The result: faster test development, consistent quality, and lower maintenance overhead."
```

### Commands
```bash
# Show multiple products
ls -d product-*/tools/playwright-shared

# Show shared usage
cd playwright-shared
git log --oneline | head -10
```

---

## Chapter 8: Closing (1 min)

### Visual
- Architecture diagram again
- Key benefits on screen:
  - ✓ Single source of truth
  - ✓ Bidirectional sync
  - ✓ Team autonomy
  - ✓ Easy contribution model

### Narration
```
"Git subtree enables powerful code sharing without the overhead of package management.

No npm publishing. No versioning. Just source code that works.

Ready to scale your E2E automation? Start with one shared page object
and grow from there.

Links to docs and repo templates in the description."
```

---

## Technical Setup

### Recording Tools
- **Screen**: OBS Studio or Loom
- **Terminal**: iTerm2 with large font (18pt)
- **Editor**: VS Code with theme: GitHub Dark
- **Resolution**: 1920x1080

### Terminal Setup
```bash
# Large, readable font
export PS1='\[\e[1;32m\]\w\[\e[0m\] \$ '
alias ll='ls -lah'
alias clear='clear && printf "\e[3J"'
```

### Prep Before Recording
1. Create fresh clones of both repos
2. Stage all commits mentioned in script
3. Test all commands work
4. Clear terminal history
5. Close unnecessary apps
6. Disable notifications

### Post-production
- Add chapter markers
- Add text overlays for key concepts
- Speed up long commands (e.g., npm install)
- Add background music (subtle, low volume)
- Export at 1080p, 30fps

