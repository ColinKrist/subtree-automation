#!/bin/bash
set -e

OPERATION=$1
SHARED_REMOTE="${SHARED_REMOTE:-git@github.com:org/playwright-shared.git}"
SUBTREE_PREFIX="tools/playwright-shared"

usage() {
  cat << EOF
Usage: $0 [push|pull|setup]

Operations:
  setup  - Add shared remote and initial subtree
  pull   - Pull latest changes from shared repo
  push   - Push local subtree changes to shared repo (creates PR branch)

Environment Variables:
  SHARED_REMOTE - URL of shared repo (default: $SHARED_REMOTE)

Examples:
  $0 setup
  $0 pull
  $0 push
  SHARED_REMOTE=git@github.com:myorg/my-shared.git $0 setup
EOF
  exit 1
}

setup() {
  echo "Setting up shared subtree..."
  git remote add shared "$SHARED_REMOTE" 2>/dev/null || echo "Remote 'shared' already exists"
  git fetch shared
  git subtree add --prefix="$SUBTREE_PREFIX" shared main --squash
  echo "✓ Setup complete"
}

pull() {
  echo "Pulling updates from shared..."
  git fetch shared
  git subtree pull --prefix="$SUBTREE_PREFIX" shared main --squash
  echo "✓ Pull complete"
}

push() {
  echo "Pushing subtree changes to shared..."
  BRANCH_NAME="manual-sync/$(git config user.name | tr ' ' '-' | tr '[:upper:]' '[:lower:]')/$(date +%s)"
  
  echo "Creating split branch..."
  git subtree split --prefix="$SUBTREE_PREFIX" --squash -b temp-split
  
  echo "Pushing to shared repo..."
  git push shared temp-split:refs/heads/"$BRANCH_NAME"
  
  echo "Cleaning up..."
  git branch -D temp-split
  
  echo "✓ Pushed to branch: $BRANCH_NAME"
  echo ""
  echo "Next steps:"
  echo "1. Go to shared repo: $SHARED_REMOTE"
  echo "2. Create PR from branch: $BRANCH_NAME"
}

case "$OPERATION" in
  setup) setup ;;
  pull) pull ;;
  push) push ;;
  *) usage ;;
esac

