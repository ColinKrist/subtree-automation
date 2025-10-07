# Pull Request Template

## For: playwright-shared repo

### Changes from Product Repo

```markdown
## Overview
Brief description of changes being contributed from product repo.

## Motivation
Why is this change needed? What problem does it solve?

## Changes
- [ ] New page objects
- [ ] Updated selectors
- [ ] New fixtures/utilities
- [ ] Bug fixes
- [ ] Documentation

## Files Changed
- `src/pages/LoginPage.ts` - Updated selector for new UI
- `src/utils/auth.ts` - Added helper for token refresh

## Source
- **Product Repo**: [product-repo-name]
- **Original PR**: [link if applicable]
- **Contributor**: @username

## Testing
- [ ] All existing tests pass
- [ ] New tests added if applicable
- [ ] Manually tested in source product

## Breaking Changes
- [ ] None
- [ ] Yes (describe below)

**Breaking change details**:
_If yes, describe what breaks and migration path_

## Checklist
- [ ] Code follows project style guidelines
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] TypeScript types correct
- [ ] No hardcoded product-specific values

## Post-merge Actions
- [ ] Product repos need to pull this change
- [ ] Announcement in Slack #automation channel
- [ ] Migration guide needed (if breaking)
```

---

## For: product-repo (shared code changes)

### Changes to Shared Automation

```markdown
## Overview
Brief description of changes made to tools/playwright-shared/

## Checklist Before Push
- [ ] Changes isolated to tools/playwright-shared/ directory
- [ ] Tested locally: `npm run test:shared`
- [ ] No product-specific code in shared files
- [ ] Ready to share with other products

## Plan
- [ ] Will push to shared repo via: `npm run sync:shared:push`
- [ ] Will create PR in playwright-shared
- [ ] After merge, will pull changes back

## Files Changed
- `tools/playwright-shared/src/pages/LoginPage.ts`

## Context
Why are we changing shared code?
```

---

## Review Guidelines

### For Shared Repo Reviewers

**Approval criteria**:
- Code is product-agnostic (no hardcoded URLs, product names, etc.)
- Tests pass in shared CI
- Types are correct and exported
- Documentation updated
- No unnecessary dependencies added

**Questions to ask**:
- Will this work for all products?
- Are there any breaking changes?
- Is this the right level of abstraction?
- Should this be configurable?

### For Product Repo Reviewers

**Approval criteria**:
- Changes to shared code are in separate commits
- Shared tests still pass
- Product tests pass with changes
- Clear plan for upstreaming to shared repo

**Questions to ask**:
- Should this go to shared repo?
- Is this product-specific or reusable?
- Have we tested impact on shared tests?

