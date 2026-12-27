#!/usr/bin/env bash
set -euo pipefail

OWNER="${GITHUB_REPOSITORY_OWNER:-laatuhaire}"
REPOSITORY="${GITHUB_REPOSITORY#*/}"
if [[ "$REPOSITORY" == "$GITHUB_REPOSITORY" ]]; then
  REPOSITORY="smartschool-transit"
fi

issue_node_id() {
  local number="$1"
  gh api graphql \
    -f query='query($owner:String!,$name:String!,$number:Int!){repository(owner:$owner,name:$name){issue(number:$number){id}}}' \
    -F owner="$OWNER" -F name="$REPOSITORY" -F number="$number" \
    --jq '.data.repository.issue.id'
}

issue_parent_number() {
  local number="$1"
  gh api graphql \
    -f query='query($owner:String!,$name:String!,$number:Int!){repository(owner:$owner,name:$name){issue(number:$number){parent{number}}}}' \
    -F owner="$OWNER" -F name="$REPOSITORY" -F number="$number" \
    --jq '.data.repository.issue.parent.number // empty'
}

parent_child_numbers() {
  local number="$1"
  gh api graphql \
    -f query='query($owner:String!,$name:String!,$number:Int!){repository(owner:$owner,name:$name){issue(number:$number){subIssues(first:100){nodes{number}}}}}' \
    -F owner="$OWNER" -F name="$REPOSITORY" -F number="$number" \
    --jq '.data.repository.issue.subIssues.nodes[].number'
}

add_sub_issue() {
  local parent_number="$1"
  local child_number="$2"
  local parent_id child_id existing_parent children

  parent_id="$(issue_node_id "$parent_number")"
  child_id="$(issue_node_id "$child_number")"

  if [[ -z "$parent_id" || "$parent_id" == "null" || -z "$child_id" || "$child_id" == "null" ]]; then
    echo "Could not resolve GitHub issue node IDs for #$parent_number -> #$child_number" >&2
    return 1
  fi

  children="$(parent_child_numbers "$parent_number" || true)"
  if grep -Fxq "$child_number" <<< "$children"; then
    echo "Already registered: #$child_number under #$parent_number"
    return 0
  fi

  existing_parent="$(issue_parent_number "$child_number")"
  if [[ -n "$existing_parent" && "$existing_parent" != "$parent_number" ]]; then
    echo "Refusing to reparent #$child_number from #$existing_parent to #$parent_number" >&2
    return 1
  fi

  gh api graphql \
    -f query='mutation($parentId:ID!,$childId:ID!){addSubIssue(input:{issueId:$parentId,subIssueId:$childId}){issue{number} subIssue{number}}}' \
    -F parentId="$parent_id" -F childId="$child_id" \
    --jq '"Added #\(.data.addSubIssue.subIssue.number) under #\(.data.addSubIssue.issue.number)"'
}

verify_children() {
  local parent_number="$1"
  shift
  local actual child
  actual="$(parent_child_numbers "$parent_number")"
  for child in "$@"; do
    if ! grep -Fxq "$child" <<< "$actual"; then
      echo "Verification failed: #$child is not a native sub-issue of #$parent_number" >&2
      return 1
    fi
  done
  echo "Verified parent #$parent_number: $*"
}

# Sprint 5 parent and its eight completed verification/gap-closure issues.
for child in 67 68 69 70 71 72 73 74; do
  add_sub_issue 65 "$child"
done

# Sprint 6 parent and its fifteen planned delivery items, including item 16.
for child in 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 91; do
  add_sub_issue 66 "$child"
done

# The production MongoDB connection implementation is a nested technical task
# within the broader Atlas provisioning and live-persistence issue.
add_sub_issue 87 90

verify_children 65 67 68 69 70 71 72 73 74
verify_children 66 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 91
verify_children 87 90
