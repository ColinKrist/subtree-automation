# Mermaid Diagrams

Visual representations of the shared automation architecture and workflows.

---

## 1. Repository Topology

```mermaid
flowchart TB
  subgraph shared["playwright-shared (Canonical Parent)"]
    pom[Page Objects]
    fix[Fixtures]
    util[Utils]
    tests[Smoke Tests]
  end
  
  subgraph prod1["product-repo-1"]
    sub1[tools/playwright-shared/]
    tests1[E2E Tests]
  end
  
  subgraph prod2["product-repo-2"]
    sub2[tools/playwright-shared/]
    tests2[E2E Tests]
  end
  
  subgraph prod3["product-repo-3"]
    sub3[tools/playwright-shared/]
    tests3[E2E Tests]
  end
  
  shared -->|git subtree pull| sub1
  shared -->|git subtree pull| sub2
  shared -->|git subtree pull| sub3
  
  sub1 -.->|PR via subtree split| shared
  sub2 -.->|PR via subtree split| shared
  sub3 -.->|PR via subtree split| shared
  
  sub1 --> tests1
  sub2 --> tests2
  sub3 --> tests3
```

---

## 2. Subtree Pull Lifecycle

```mermaid
sequenceDiagram
  participant S as playwright-shared
  participant P as product-repo
  
  Note over S: Change committed<br/>to main branch
  S->>S: CI runs tests
  
  Note over P: Developer pulls update
  P->>S: git fetch shared
  P->>S: git subtree pull<br/>--prefix tools/playwright-shared
  S->>P: Updated files merged
  P->>P: Resolve conflicts (if any)
  P->>P: git push origin main
  
  Note over P: Shared code updated
```

---

## 3. Subtree Push Lifecycle (Contribution)

```mermaid
sequenceDiagram
  participant P as product-repo
  participant B as Branch (shared-split)
  participant S as playwright-shared
  participant PR as Pull Request
  
  Note over P: Edit tools/playwright-shared/
  P->>P: git commit changes
  
  P->>B: git subtree split<br/>--prefix tools/playwright-shared
  Note over B: Temporary branch<br/>with only shared code
  
  B->>S: git push shared-split:feature/fix
  Note over S: Feature branch created
  
  S->>PR: Open PR:<br/>feature/fix → main
  PR->>PR: CI runs tests
  PR->>PR: Team reviews
  
  PR->>S: Merge to main
  
  Note over P: Pull merged changes
  P->>S: git subtree pull
  S->>P: Updated files merged
```

---

## 4. CI Pipeline Flow

```mermaid
flowchart LR
  subgraph shared_ci["playwright-shared CI"]
    A1[Push to main]
    A2[Run linter]
    A3[Run TypeScript]
    A4[Run Playwright tests]
    A5[Upload artifacts]
    
    A1 --> A2
    A2 --> A3
    A3 --> A4
    A4 --> A5
  end
  
  subgraph product_ci["product-repo CI"]
    B1[Push to main]
    B2[Sync shared subtree<br/>optional]
    B3[Run linter]
    B4[Run E2E tests<br/>matrix: browsers]
    B5[Upload artifacts]
    
    B1 --> B2
    B2 --> B3
    B3 --> B4
    B4 --> B5
  end
  
  A5 -.->|Shared tests pass| B2
```

---

## 5. Page Object Usage Flow

```mermaid
flowchart TD
  A[Developer writes E2E test]
  B[Import POM from<br/>tools/playwright-shared/src/pages/]
  C[Instantiate page object]
  D[Call page methods]
  E[Run test]
  F{Test passes?}
  G[Commit test]
  H[Debug/fix]
  
  A --> B
  B --> C
  C --> D
  D --> E
  E --> F
  F -->|Yes| G
  F -->|No| H
  H --> D
```

---

## 6. Conflict Resolution Flow

```mermaid
flowchart TD
  A[git subtree pull]
  B{Conflicts?}
  C[Edit conflicting files<br/>in tools/playwright-shared/]
  D[git add resolved files]
  E[git commit]
  F[git push origin main]
  G[No conflicts<br/>Auto-merged]
  
  A --> B
  B -->|Yes| C
  B -->|No| G
  C --> D
  D --> E
  E --> F
  G --> F
```

---

## 7. git-filter-repo Extract Flow

```mermaid
flowchart LR
  A[Monorepo with<br/>src/pages/ and others]
  B[Clone --mirror]
  C[git filter-repo<br/>--path src/pages/]
  D[Extracted repo<br/>only src/pages/ with history]
  E[Push to new remote<br/>playwright-shared]
  
  A --> B
  B --> C
  C --> D
  D --> E
```

---

## 8. Team Collaboration Model

```mermaid
flowchart TB
  subgraph platform["Platform/QA Team"]
    maintain[Maintains<br/>playwright-shared]
    review[Reviews PRs<br/>from products]
    release[Announces updates]
  end
  
  subgraph product_a["Product Team A"]
    use_a[Uses shared POMs]
    contribute_a[Contributes fixes]
    pulls_a[Pulls updates]
  end
  
  subgraph product_b["Product Team B"]
    use_b[Uses shared POMs]
    contribute_b[Contributes fixes]
    pulls_b[Pulls updates]
  end
  
  maintain -->|Sync| pulls_a
  maintain -->|Sync| pulls_b
  
  contribute_a -.->|PR| review
  contribute_b -.->|PR| review
  
  review -->|Merged| release
  release -->|Notify| product_a
  release -->|Notify| product_b
```

---

## 9. Full Lifecycle (End-to-End)

```mermaid
flowchart TD
  Start[New Product Starts]
  Setup[Setup: git subtree add]
  Import[Import shared POMs in tests]
  Develop[Develop product tests]
  Run[Run E2E tests in CI]
  
  Update{Shared<br/>updated?}
  Pull[git subtree pull]
  
  Change{Need to fix<br/>shared code?}
  Edit[Edit tools/playwright-shared/]
  Split[git subtree split]
  PushBranch[Push to feature branch]
  OpenPR[Open PR in shared repo]
  Review[Team reviews]
  Merge[Merge to shared main]
  Sync[Pull merged changes back]
  
  Start --> Setup
  Setup --> Import
  Import --> Develop
  Develop --> Run
  Run --> Update
  
  Update -->|Yes| Pull
  Update -->|No| Change
  Pull --> Change
  
  Change -->|Yes| Edit
  Change -->|No| Run
  
  Edit --> Split
  Split --> PushBranch
  PushBranch --> OpenPR
  OpenPR --> Review
  Review --> Merge
  Merge --> Sync
  Sync --> Run
```

---

## 10. Architecture Layers

```mermaid
graph TB
  subgraph layer1["Product Layer"]
    PA[Product A Tests]
    PB[Product B Tests]
    PC[Product C Tests]
  end
  
  subgraph layer2["Import Layer (Subtree)"]
    SA[tools/playwright-shared/]
    SB[tools/playwright-shared/]
    SC[tools/playwright-shared/]
  end
  
  subgraph layer3["Shared Automation Layer"]
    Shared[playwright-shared<br/>Canonical Source]
  end
  
  subgraph layer4["Playwright Layer"]
    PW[Playwright Test Framework]
  end
  
  PA --> SA
  PB --> SB
  PC --> SC
  
  SA -.->|Synced via<br/>git subtree| Shared
  SB -.->|Synced via<br/>git subtree| Shared
  SC -.->|Synced via<br/>git subtree| Shared
  
  SA --> PW
  SB --> PW
  SC --> PW
  Shared --> PW
```

---

## Usage Notes

- All diagrams render automatically in GitHub/GitLab markdown
- Can be copied to presentations (Mermaid → SVG export)
- Diagrams are versioned with docs (updates tracked)
- Use [Mermaid Live Editor](https://mermaid.live) for editing

