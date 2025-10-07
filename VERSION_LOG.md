# Version Log

## v2.0 - Automated Transparent Subtree (Current)
**Date**: October 2025

Complete architectural overhaul to make git subtrees invisible to developers. Introduced automated bidirectional sync via GitHub Actions with shared workflows, AI-assisted conflict resolution, intelligent commit filtering, and debounced push model. Extracted reusable GitHub Actions to separate repo for cross-project use.

**Key Changes**:
- Automated subtree operations via GitHub Actions
- Shared workflows in `github-actions` repo for reusability
- Intelligent commit filtering to reduce noise
- Debounced sync mechanism to batch changes
- AI-assisted conflict resolution (safe and aggressive modes)
- Single bash script for manual operations
- Push model from shared to consumers
- Configurable branch naming and parameters

---

## v1.0 - Manual Subtree Operations
**Date**: Initial

Manual git subtree workflow requiring developers to explicitly run sync commands. Documented subtree operations, CI integration, and developer tooling for shared Playwright automation across products.

**Key Features**:
- Manual npm scripts for sync operations
- Git subtree command documentation
- Basic CI/CD integration
- Developer experience tooling

---

**Migration Path**: See [docs/MIGRATION.md](docs/MIGRATION.md) for upgrading from v1 to v2.

