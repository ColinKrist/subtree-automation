# v1.0 - Manual Subtree Operations

**Archived**: October 2025

This directory contains documentation for the original manual git subtree workflow.

---

## Overview

Version 1.0 required developers to explicitly run npm scripts to sync shared automation code:

```bash
# Pull updates from shared
npm run sync:shared:pull

# Push changes back to shared
npm run sync:shared:push
```

---

## Why Archived?

v2.0 introduced fully automated transparent subtree operations via GitHub Actions, eliminating the need for manual commands in the developer workflow.

See [VERSION_LOG.md](../../VERSION_LOG.md) for full changelog.

---

## Migration

If still using v1.0 workflows, see [../MIGRATION.md](../MIGRATION.md) for upgrade instructions.

---

## Contents

- **AGENTS_TASKS.md** - Agent breakdown for implementation
- **ARCHITECTURE.md** - Original architecture design
- **CI.md** - GitHub Actions for manual workflow
- **DEVEX.md** - Developer experience tooling
- **EXECUTION-PLAN.md** - Implementation phases
- **GIT-FILTER-REPO.md** - git-filter-repo usage guide
- **MERMAID_DIAGRAMS.md** - Visual diagrams (manual flow)
- **PR_TEMPLATE.md** - Pull request templates
- **VIDEO-SCRIPT.md** - Demo video script
- **WORKFLOW.md** - Manual subtree operations guide

---

## Historical Context

v1.0 served as the foundation for understanding git subtree patterns and proving the value of shared automation. Key learnings:

- **Manual friction** - Developers forgot to run sync commands
- **Inconsistent timing** - No standard for when to sync
- **Merge conflicts** - Manual resolution required expertise
- **Noise** - All commits triggered sync, not just relevant ones

These insights directly informed the v2.0 automated architecture.

---

## Reference Use Only

Keep this documentation for:
- Historical reference
- Understanding evolution
- Troubleshooting legacy setups
- Comparing manual vs automated approaches

**Do not implement new projects using v1.0 patterns.**

Use v2.0 (current) for all new implementations.

