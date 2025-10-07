# Mermaid Diagrams

Visual representations of automated transparent subtree architecture.

---

## 1. Three-Repository Architecture

```mermaid
flowchart TB
  subgraph github_actions["github-actions<br/>(Reusable Workflows)"]
    push_wf[subtree-push.yml]
    pull_wf[subtree-pull.yml]
    conflict_wf[conflict-resolver.yml]
    filter_wf[commit-filter.yml]
  end
  
  subgraph shared["playwright-shared<br/>(Canonical Source)"]
    pom[Page Objects]
    fixtures[Fixtures]
    utils[Utils]
    consumers[consumers.json]
    script[scripts/sync.sh]
  end
  
  subgraph prod1["product-repo-1"]
    sub1[tools/playwright-shared/]
    tests1[E2E Tests]
    workflow1[auto-sync workflow]
  end
  
  subgraph prod2["product-repo-2"]
    sub2[tools/playwright-shared/]
    tests2[E2E Tests]
    workflow2[auto-sync workflow]
  end
  
  github_actions -.->|reuses| workflow1
  github_actions -.->|reuses| workflow2
  github_actions -.->|reuses| shared
  
  shared -->|auto PR| sub1
  shared -->|auto PR| sub2
  
  sub1 -.->|auto PR| shared
  sub2 -.->|auto PR| shared
  
  sub1 --> tests1
  sub2 --> tests2
```

---

## 2. Automated Push Flow (Product → Shared)

```mermaid
sequenceDiagram
  actor Dev as Developer
  participant P as product-repo
  participant GHA as GitHub Actions<br/>(shared workflows)
  participant Filter as commit-filter
  participant Split as subtree-split
  participant S as playwright-shared
  participant PR as Pull Request
  
  Dev->>P: Edit tools/playwright-shared/
  Dev->>P: git commit & push
  
  Note over P: Workflow triggered<br/>on push to main
  
  P->>GHA: Run auto-sync workflow
  GHA->>Filter: Check if subtree affected
  Filter->>Filter: Analyze commits
  Filter->>GHA: has_changes=true
  
  GHA->>Split: git subtree split --squash
  Split->>Split: Extract only subtree commits
  Split->>GHA: Split branch ready
  
  GHA->>S: Push branch: auto-sync/{repo}/{timestamp}
  GHA->>PR: Create PR in shared repo
  
  Note over PR,S: PR template with<br/>commits, author, metadata
  
  Note over Dev: Receives GitHub notification
  
  Note over PR: Team reviews
  PR->>S: Merge to main
  
  Note over S: Triggers sync to all products
```

---

## 3. Automated Pull Flow (Shared → Products)

```mermaid
sequenceDiagram
  participant S as playwright-shared
  participant GHA as GitHub Actions
  participant Debounce as Debounce Logic
  participant C as consumers.json
  participant P1 as product-repo-1
  participant P2 as product-repo-2
  participant AI as AI Conflict Resolver
  participant PR as Pull Requests
  
  S->>GHA: Push to main
  GHA->>Debounce: Wait for batching
  
  Note over Debounce: Wait 5 minutes<br/>Check for new commits
  
  alt New commits arrive
    Debounce->>GHA: Skip (newer workflow will handle)
  else No new commits
    Debounce->>GHA: Proceed with sync
    
    GHA->>C: Load registered consumers
    C->>GHA: Return list of products
    
    par Sync to Product 1
      GHA->>P1: Clone repo
      GHA->>P1: git subtree pull --squash
      
      alt No conflicts
        GHA->>PR: Create clean PR
      else Conflicts
        GHA->>AI: Invoke conflict-resolver
        AI->>AI: Analyze & resolve
        AI->>PR: Create PR with AI resolution
      end
    and Sync to Product 2
      GHA->>P2: Clone repo
      GHA->>P2: git subtree pull --squash
      
      alt No conflicts
        GHA->>PR: Create clean PR
      else Conflicts
        GHA->>AI: Invoke conflict-resolver
        AI->>AI: Analyze & resolve
        AI->>PR: Create PR with AI resolution
      end
    end
  end
```

---

## 4. Debounce Mechanism

```mermaid
flowchart TD
  Start[Commit pushed to shared/main]
  Wait1[Wait 5 minutes]
  Check1{New commits<br/>in last 5 min?}
  Skip[Skip this workflow run]
  Wait2[Continue waiting]
  MaxCheck{Waited<br/>30 min?}
  Proceed[Proceed with sync]
  
  Start --> Wait1
  Wait1 --> Check1
  Check1 -->|Yes| Wait2
  Check1 -->|No| Proceed
  Wait2 --> MaxCheck
  MaxCheck -->|No| Wait1
  MaxCheck -->|Yes| Proceed
  
  style Skip fill:#ff9999
  style Proceed fill:#99ff99
```

---

## 5. AI Conflict Resolution (Safe Mode)

```mermaid
sequenceDiagram
  participant GHA as GitHub Actions
  participant Git as git subtree pull
  participant AI as Claude AI
  participant Files as Conflict Files
  participant PR as Pull Request
  participant Dev as Developer
  
  GHA->>Git: Attempt subtree pull
  Git->>GHA: Conflict detected
  
  GHA->>Files: Get conflicted files
  Files->>GHA: List of files
  
  loop For each file
    GHA->>AI: Send conflict content
    Note over AI: Analyze conflict<br/>Generate resolution<br/>Preserve both sides when possible
    AI->>GHA: Return resolved content
    GHA->>Files: Write resolution
  end
  
  GHA->>PR: Create branch with resolution
  GHA->>PR: Add label: "ai-resolved-conflicts"
  GHA->>Dev: Assign for review
  
  Dev->>PR: Review AI resolution
  
  alt Resolution acceptable
    Dev->>PR: Approve & merge
  else Resolution needs changes
    Dev->>PR: Request changes
    Dev->>Files: Manual corrections
    Dev->>PR: Merge
  end
```

---

## 6. AI Conflict Resolution (Aggressive Mode)

```mermaid
flowchart TD
  Start[Conflict detected]
  AI[AI attempts resolution]
  Resolved{All conflicts<br/>resolved?}
  Tests[Run test suite]
  TestPass{Tests pass?}
  Commit[Auto-commit to main]
  PR[Create PR for review]
  Done[Done]
  
  Start --> AI
  AI --> Resolved
  Resolved -->|Yes| Tests
  Resolved -->|No| PR
  Tests --> TestPass
  TestPass -->|Yes| Commit
  TestPass -->|No| PR
  Commit --> Done
  PR --> Done
  
  style Commit fill:#99ff99
  style PR fill:#ffff99
```

---

## 7. Commit Filtering Process

```mermaid
flowchart LR
  Commits[Push with 5 commits]
  Filter[commit-filter workflow]
  Analyze[Analyze each commit]
  Check1{Commit 1:<br/>src/app.ts}
  Check2{Commit 2:<br/>tools/playwright-shared/}
  Check3{Commit 3:<br/>README.md}
  Check4{Commit 4:<br/>tools/playwright-shared/}
  Check5{Commit 5:<br/>tests/unit/}
  Include2[Include]
  Include4[Include]
  Exclude1[Exclude]
  Exclude3[Exclude]
  Exclude5[Exclude]
  Split[Split filtered commits]
  
  Commits --> Filter
  Filter --> Analyze
  Analyze --> Check1
  Analyze --> Check2
  Analyze --> Check3
  Analyze --> Check4
  Analyze --> Check5
  
  Check1 -->|Outside subtree| Exclude1
  Check2 -->|In subtree| Include2
  Check3 -->|Outside subtree| Exclude3
  Check4 -->|In subtree| Include4
  Check5 -->|Outside subtree| Exclude5
  
  Include2 --> Split
  Include4 --> Split
  
  style Include2 fill:#99ff99
  style Include4 fill:#99ff99
  style Exclude1 fill:#ff9999
  style Exclude3 fill:#ff9999
  style Exclude5 fill:#ff9999
```

---

## 8. Manual Override Workflow

```mermaid
flowchart TD
  Dev[Developer needs manual sync]
  Reason{Why manual?}
  AutoFail[Automation failed]
  Urgent[Urgent hotfix]
  Testing[Testing changes]
  
  Script[Run sync.sh script]
  Pull[npm run sync:shared -- pull]
  Push[npm run sync:shared -- push]
  Setup[npm run sync:shared -- setup]
  
  PullOp[git subtree pull]
  PushOp[git subtree split & push]
  SetupOp[git subtree add]
  
  Done[Manual operation complete]
  
  Dev --> Reason
  Reason --> AutoFail
  Reason --> Urgent
  Reason --> Testing
  
  AutoFail --> Script
  Urgent --> Script
  Testing --> Script
  
  Script --> Pull
  Script --> Push
  Script --> Setup
  
  Pull --> PullOp
  Push --> PushOp
  Setup --> SetupOp
  
  PullOp --> Done
  PushOp --> Done
  SetupOp --> Done
```

---

## 9. Full Developer Journey (Transparent)

```mermaid
flowchart TD
  Dev[Developer needs to update<br/>shared LoginPage]
  Edit[Edit tools/playwright-shared/<br/>src/pages/LoginPage.ts]
  Commit[git add & commit]
  Push[git push]
  
  Auto1[✨ Automation detects change]
  Filter[✨ Filters commits]
  Split[✨ Splits subtree]
  PR1[✨ Creates PR in shared repo]
  
  Review[Team reviews PR]
  Merge[Merge PR]
  
  Auto2[✨ Triggers sync to products]
  Debounce[✨ Debounce waits]
  Multi[✨ Syncs to all products]
  PRs[✨ Creates PRs in products]
  
  Teams[Product teams review]
  MergeProd[Merge to products]
  
  Complete[✅ Change propagated<br/>to all products]
  
  Dev --> Edit
  Edit --> Commit
  Commit --> Push
  Push --> Auto1
  
  Auto1 --> Filter
  Filter --> Split
  Split --> PR1
  
  PR1 --> Review
  Review --> Merge
  
  Merge --> Auto2
  Auto2 --> Debounce
  Debounce --> Multi
  Multi --> PRs
  
  PRs --> Teams
  Teams --> MergeProd
  MergeProd --> Complete
  
  style Auto1 fill:#e6f3ff
  style Filter fill:#e6f3ff
  style Split fill:#e6f3ff
  style PR1 fill:#e6f3ff
  style Auto2 fill:#e6f3ff
  style Debounce fill:#e6f3ff
  style Multi fill:#e6f3ff
  style PRs fill:#e6f3ff
  style Complete fill:#99ff99
```

---

## 10. Consumer Registry Management

```mermaid
flowchart TB
  Registry[consumers.json in<br/>playwright-shared]
  
  subgraph Config["Product Configuration"]
    Prod1Config[Product 1:<br/>- subtree path<br/>- branch template<br/>- debounce<br/>- auto-merge: false]
    Prod2Config[Product 2:<br/>- subtree path<br/>- branch template<br/>- debounce<br/>- auto-merge: true]
    Prod3Config[Product 3:<br/>- subtree path<br/>- branch template<br/>- debounce<br/>- conflict resolution]
  end
  
  Workflow[sync-to-consumers workflow]
  Matrix[Matrix strategy]
  
  subgraph Parallel["Parallel Execution"]
    Job1[Sync to Product 1]
    Job2[Sync to Product 2]
    Job3[Sync to Product 3]
  end
  
  Registry --> Workflow
  Workflow --> Matrix
  Matrix --> Parallel
  
  Prod1Config -.->|configures| Job1
  Prod2Config -.->|configures| Job2
  Prod3Config -.->|configures| Job3
```

---

## 11. Workflow Reusability Pattern

```mermaid
flowchart TB
  subgraph Shared["github-actions repo<br/>(Single Source)"]
    PushWF[subtree-push.yml]
    PullWF[subtree-pull.yml]
    ConflictWF[conflict-resolver.yml]
  end
  
  subgraph Consumers["Multiple Repos Using Workflows"]
    SharedRepo[playwright-shared]
    Prod1[product-repo-1]
    Prod2[product-repo-2]
    Prod3[product-repo-3]
    
    OtherUseCase1[api-shared → products]
    OtherUseCase2[ui-components → apps]
  end
  
  PushWF -.->|uses @v1| Prod1
  PushWF -.->|uses @v1| Prod2
  PushWF -.->|uses @v1| Prod3
  
  PullWF -.->|uses @v1| SharedRepo
  PullWF -.->|uses @v1| OtherUseCase1
  PullWF -.->|uses @v1| OtherUseCase2
  
  ConflictWF -.->|uses @v1| SharedRepo
  ConflictWF -.->|uses @v1| Prod1
  ConflictWF -.->|uses @v1| OtherUseCase2
  
  style Shared fill:#e6f3ff
```

---

## 12. Template Variable Interpolation

```mermaid
flowchart LR
  Template["Branch template:<br/>auto-sync/{repo_name}/{timestamp}"]
  
  subgraph Variables
    RepoName[repo_name: product-repo-1]
    Timestamp[timestamp: 1696723200]
    Actor[actor: johndoe]
    SHA[sha: a1b2c3d]
  end
  
  Interpolate[Template Engine]
  Result["Result:<br/>auto-sync/product-repo-1/1696723200"]
  
  Template --> Interpolate
  Variables --> Interpolate
  Interpolate --> Result
  
  style Result fill:#99ff99
```

---

## 13. Noise Reduction Strategy

```mermaid
flowchart TD
  AllCommits[10 commits pushed]
  
  Filter1[Step 1: Path filtering]
  Filtered1[3 commits touch<br/>tools/playwright-shared/]
  
  Filter2[Step 2: Meaningful changes]
  Filtered2[2 commits have<br/>>5 lines changed]
  
  Debounce[Step 3: Debounce]
  Batched[Batch with commits<br/>from next 5 minutes]
  
  SinglePR[Result: 1 PR instead of 10]
  
  AllCommits --> Filter1
  Filter1 --> Filtered1
  Filtered1 --> Filter2
  Filter2 --> Filtered2
  Filtered2 --> Debounce
  Debounce --> Batched
  Batched --> SinglePR
  
  style AllCommits fill:#ff9999
  style SinglePR fill:#99ff99
```

---

## 14. Multi-Product Propagation

```mermaid
flowchart TD
  Change[Developer commits change<br/>to LoginPage in Product A]
  
  AutoPR[Auto-PR to shared repo]
  SharedMain[Merged to shared/main]
  
  Trigger[Triggers sync to all products]
  
  subgraph Parallel["Parallel PRs Created"]
    PRA[PR in Product A<br/>(sync back)]
    PRB[PR in Product B]
    PRC[PR in Product C]
    PRD[PR in Product D]
    PRE[PR in Product E]
  end
  
  Review[Teams review & merge]
  
  Complete[All products updated<br/>with LoginPage fix]
  
  Change --> AutoPR
  AutoPR --> SharedMain
  SharedMain --> Trigger
  
  Trigger --> PRA
  Trigger --> PRB
  Trigger --> PRC
  Trigger --> PRD
  Trigger --> PRE
  
  PRA --> Review
  PRB --> Review
  PRC --> Review
  PRD --> Review
  PRE --> Review
  
  Review --> Complete
  
  style Complete fill:#99ff99
```

---

## Usage Notes

- All diagrams render in GitHub/GitLab markdown
- Edit at [Mermaid Live Editor](https://mermaid.live)
- Export as SVG for presentations
- Diagrams versioned with documentation
- Update diagrams when architecture changes

