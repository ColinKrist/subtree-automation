# Agent Task Breakdown

Parallel, scoped tasks for implementation by multiple agents.

---

## Agent 1: Scaffold playwright-shared Repo

**Responsibility**: Create canonical shared automation repository

**Tasks**:
- [ ] Initialize Git repo
- [ ] Create directory structure (src/, tests/, docs/)
- [ ] Write package.json with Playwright dependencies
- [ ] Create playwright.config.ts
- [ ] Implement LoginPage POM (src/pages/LoginPage.ts)
- [ ] Implement DashboardPage POM (src/pages/DashboardPage.ts)
- [ ] Create sample smoke test (tests/smoke/login.spec.ts)
- [ ] Write README.md

**Deliverables**:
- `playwright-shared/` repo scaffold
- Working POM examples
- Passing smoke tests

**Dependencies**: None

---

## Agent 2: Scaffold product-repo

**Responsibility**: Create product repository that consumes shared automation

**Tasks**:
- [ ] Initialize Git repo
- [ ] Create directory structure (src/, tests/e2e/)
- [ ] Write package.json
- [ ] Create playwright.config.ts that extends shared config
- [ ] Add placeholder for subtree at tools/playwright-shared/
- [ ] Write product-specific E2E test importing shared POM
- [ ] Write README.md

**Deliverables**:
- `product-repo/` scaffold
- Test file showing shared POM import pattern
- Documentation stub for HOW_TO_SYNC_SHARED.md

**Dependencies**: Agent 1 (needs POM interface)

---

## Agent 3: Subtree Sync Automation

**Responsibility**: Create scripts and tooling for subtree operations

**Tasks**:
- [ ] Write tools/sync-shared.sh (setup, pull, push commands)
- [ ] Make script executable and test all modes
- [ ] Add npm scripts to package.json (sync:pull, sync:push)
- [ ] Document script usage
- [ ] Create error handling for common issues

**Deliverables**:
- `tools/sync-shared.sh` script
- Package.json scripts
- Usage documentation (WORKFLOW.md)

**Dependencies**: None

---

## Agent 4: CI/CD Integration

**Responsibility**: GitHub Actions workflows for both repos

**Tasks**:
- [ ] Create .github/workflows/ci.yml for playwright-shared
  - Run tests on push/PR
  - Lint and type-check
- [ ] Create .github/workflows/e2e.yml for product-repo
  - Matrix test across browsers
  - Upload artifacts
- [ ] Create .github/workflows/sync-shared.yml (optional auto-sync)
- [ ] Create .github/workflows/push-to-shared.yml (manual workflow)
- [ ] Document required secrets (GH_PAT)

**Deliverables**:
- Working CI workflows for both repos
- Documentation (CI.md)

**Dependencies**: Agent 1, 2 (need repos to exist)

---

## Agent 5: Documentation Suite

**Responsibility**: Complete documentation package

**Tasks**:
- [ ] Write ARCHITECTURE.md with Mermaid diagrams
- [ ] Write WORKFLOW.md with step-by-step subtree commands
- [ ] Write GIT-FILTER-REPO.md with use cases
- [ ] Write DEVEX.md with tooling recommendations
- [ ] Write CI.md with workflow explanations
- [ ] Write PR_TEMPLATE.md for both repos
- [ ] Write MERMAID_DIAGRAMS.md with multiple flow diagrams
- [ ] Create consistent formatting and navigation

**Deliverables**:
- `docs/` folder with all markdown files
- Mermaid diagrams embedded
- Cross-references between docs

**Dependencies**: Agent 3, 4 (needs workflow details)

---

## Agent 6: Developer Experience Polish

**Responsibility**: Linting, formatting, hooks, and DX tooling

**Tasks**:
- [ ] Configure ESLint with TypeScript rules
- [ ] Configure Prettier
- [ ] Setup Husky pre-commit hooks
- [ ] Configure lint-staged
- [ ] Setup commitlint with conventional commits
- [ ] Create .vscode/settings.json and extensions.json
- [ ] Add npm scripts for lint/format
- [ ] Test all hooks work correctly

**Deliverables**:
- .husky/ directory with hooks
- ESLint, Prettier, commitlint configs
- VS Code workspace settings
- Documentation in DEVEX.md

**Dependencies**: Agent 1, 2 (need repos)

---

## Agent 7: Demo Video Planning

**Responsibility**: Video script, recording plan, and presentation materials

**Tasks**:
- [ ] Write detailed VIDEO-SCRIPT.md with chapters
- [ ] Define narration for each section
- [ ] List all commands to run
- [ ] Create recording checklist
- [ ] Define technical setup requirements
- [ ] Outline visual flow and transitions
- [ ] Create chapter markers and timestamps
- [ ] List post-production steps

**Deliverables**:
- VIDEO-SCRIPT.md with complete narration
- Recording checklist
- Technical setup guide

**Dependencies**: Agent 1, 2, 3 (needs working system to demo)

---

## Agent 8: Quality Assurance

**Responsibility**: Validation, testing, and verification

**Tasks**:
- [ ] Test subtree add/pull/push workflows end-to-end
- [ ] Verify POMs work correctly when imported
- [ ] Test CI workflows in both repos
- [ ] Verify sync scripts work
- [ ] Test conflict resolution scenarios
- [ ] Verify documentation accuracy
- [ ] Create verification checklist
- [ ] Write smoke tests for validation

**Deliverables**:
- QA verification checklist
- Validation test suite
- Bug reports for other agents

**Dependencies**: All other agents (validates their work)

---

## Coordination

### Sequencing

**Phase 1** (Parallel):
- Agent 1: Scaffold playwright-shared
- Agent 3: Write sync scripts
- Agent 5: Start documentation

**Phase 2** (After Phase 1):
- Agent 2: Scaffold product-repo (needs Agent 1's POMs)
- Agent 4: CI workflows (needs repos)
- Agent 6: DX tooling (needs repos)

**Phase 3** (After Phase 2):
- Agent 7: Video script (needs working system)
- Agent 8: QA validation (validates everything)

### Communication

- Share POM interfaces early (Agent 1 → Agent 2)
- Share workflow details (Agent 3 → Agent 5)
- Share repo structures (Agent 1, 2 → Agent 6)
- Report blockers in shared channel

### Success Criteria

- [ ] Both repos scaffold and working
- [ ] Subtree workflows tested end-to-end
- [ ] CI pipelines green
- [ ] All documentation complete
- [ ] DX tooling functional
- [ ] Video script ready for recording
- [ ] QA validation passed

