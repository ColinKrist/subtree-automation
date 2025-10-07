# Git Filter-Repo Usage

## Purpose

`git-filter-repo` enables:
- Extracting subdirectory with full history into new repo
- Path rewriting during extraction
- History cleanup before subtree push

## Installation

```bash
# macOS
brew install git-filter-repo

# Linux
pip3 install git-filter-repo

# Windows
pip install git-filter-repo
```

## Use Case 1: Extract Directory to New Repo

**Scenario**: Move `src/pages/` from monorepo into standalone `playwright-shared` repo.

```bash
# 1. Clone source repo (work on copy)
git clone --no-local /path/to/monorepo tmp-extract
cd tmp-extract

# 2. Keep only src/pages/ path
git filter-repo --path src/pages/ --force

# 3. Optional: Move to root
git filter-repo --path-rename src/pages/:/ --force

# 4. Push to new remote
git remote add origin git@github.com:org/playwright-shared.git
git push origin --all --force
```

## Use Case 2: Clean History Before Subtree Push

**Scenario**: Remove sensitive data from subtree before pushing to shared repo.

```bash
# 1. Create subtree split
git subtree split --prefix=tools/playwright-shared -b temp-split

# 2. Checkout split branch
git checkout temp-split

# 3. Filter out sensitive files
git filter-repo --path-glob '*/secrets.txt' --invert-paths --force

# 4. Push filtered branch
git push shared temp-split:refs/heads/feature/cleaned

# 5. Return to main
git checkout main
git branch -D temp-split
```

## Use Case 3: Path Restructuring

**Scenario**: Reorganize directory structure during extraction.

```bash
git filter-repo \
  --path-rename old-structure/:new-structure/ \
  --path-rename src/legacy/:src/modern/ \
  --force
```

## Safety Checklist

- [ ] Work on clone, never original repo
- [ ] Backup before running filter-repo
- [ ] Verify result with `git log` and `git ls-tree`
- [ ] Communicate with team before force push
- [ ] Test extracted repo builds and runs
- [ ] Update CI references to new paths
- [ ] Document extraction in both repos

## Warnings

⚠️ **Destructive operation** - Rewrites Git history permanently

⚠️ **Force push required** - Coordinate with team

⚠️ **Remote changes** - Original remote removed; must re-add

⚠️ **Active development** - Pause commits during extraction

## Common Flags

- `--path <path>` - Keep only this path
- `--path-glob <pattern>` - Keep paths matching glob
- `--invert-paths` - Keep everything EXCEPT specified paths
- `--path-rename <old>:<new>` - Rename path during filtering
- `--force` - Override safety checks (required for most operations)

## Verification

```bash
# Check history preserved
git log --oneline

# Check directory structure
tree -L 3

# Verify file contents
cat src/pages/LoginPage.ts

# Check repo size
du -sh .git
```

## Alternative: git-filter-branch (deprecated)

Use `git-filter-repo` instead. It's faster and safer.

