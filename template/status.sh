#!/bin/bash

STATE_FILE=".claude/state/project-state.json"

if [ ! -f "$STATE_FILE" ]; then
  echo ""
  echo "  ✗ No project-state.json found. Are you in a saas-engine project?"
  echo ""
  exit 1
fi

PROJECT_NAME=$(python3 -c "import json; print(json.load(open('$STATE_FILE'))['project_name'])" 2>/dev/null || echo "unknown")

# Read step statuses
get_status() {
  python3 -c "
import json
state = json.load(open('$STATE_FILE'))
step = state.get('steps', {}).get('$1', {})
print(step.get('status', 'not_started'))
" 2>/dev/null || echo "not_started"
}

# Count documents by status
count_docs() {
  python3 -c "
import json
state = json.load(open('$STATE_FILE'))
docs = state.get('documents', {})
count = sum(1 for d in docs.values() if d.get('status') == '$1')
print(count)
" 2>/dev/null || echo "0"
}

total_docs=$(python3 -c "
import json
state = json.load(open('$STATE_FILE'))
print(len(state.get('documents', {})))
" 2>/dev/null || echo "37")

approved_docs=$(count_docs "approved")
reviewed_docs=$(count_docs "reviewed")
draft_docs=$(count_docs "draft")
needs_update_docs=$(count_docs "needs_update")
empty_docs=$(count_docs "empty")

# Status icons
icon() {
  case "$1" in
    "approved")    echo "✓" ;;
    "completed")   echo "●" ;;
    "in_progress") echo "▸" ;;
    "not_started") echo "○" ;;
    "locked")      echo "✗" ;;
    *)             echo "○" ;;
  esac
}

# Status colors
color() {
  case "$1" in
    "approved")    echo "\033[32m" ;;   # green
    "completed")   echo "\033[33m" ;;   # yellow
    "in_progress") echo "\033[36m" ;;   # cyan
    "not_started") echo "\033[37m" ;;   # white
    "locked")      echo "\033[90m" ;;   # gray
    *)             echo "\033[37m" ;;
  esac
}

RESET="\033[0m"
BOLD="\033[1m"
CYAN="\033[36m"
GREEN="\033[32m"
GRAY="\033[90m"

# Determine step statuses
S_RESEARCH=$(get_status "research-idea")
S_IDEA=$(get_status "build-idea")
S_PRODUCT=$(get_status "build-product")
S_MARKETING=$(get_status "build-marketing")
S_DESIGN=$(get_status "build-design")
S_ARCH=$(get_status "build-architecture")
S_PLAN=$(get_status "plan-development")
S_DEV=$(get_status "dev")

# Determine locked steps (previous not approved)
if [ "$S_IDEA" = "not_started" ] && [ "$S_RESEARCH" != "approved" ]; then
  S_IDEA="locked"
fi
if [ "$S_PRODUCT" = "not_started" ] && [ "$S_IDEA" != "approved" ]; then
  S_PRODUCT="locked"
fi
if [ "$S_MARKETING" = "not_started" ] && [ "$S_PRODUCT" != "approved" ]; then
  S_MARKETING="locked"
fi
if [ "$S_DESIGN" = "not_started" ] && [ "$S_MARKETING" != "approved" ]; then
  S_DESIGN="locked"
fi
if [ "$S_ARCH" = "not_started" ] && [ "$S_DESIGN" != "approved" ]; then
  S_ARCH="locked"
fi
if [ "$S_PLAN" = "not_started" ] && [ "$S_ARCH" != "approved" ]; then
  S_PLAN="locked"
fi
if [ "$S_DEV" = "not_started" ] && [ "$S_PLAN" != "approved" ]; then
  S_DEV="locked"
fi

# Find next step
NEXT=""
if [ "$S_RESEARCH" = "not_started" ]; then
  NEXT="claude → /research-idea"
elif [ "$S_RESEARCH" = "completed" ]; then
  NEXT="claude → /review then /approve"
elif [ "$S_RESEARCH" = "approved" ] && [ "$S_IDEA" != "approved" ] && [ "$S_IDEA" != "completed" ] && [ "$S_IDEA" != "in_progress" ]; then
  NEXT="claude → /build-idea"
elif [ "$S_IDEA" = "completed" ]; then
  NEXT="claude → /review then /approve"
elif [ "$S_IDEA" = "approved" ] && [ "$S_PRODUCT" != "approved" ] && [ "$S_PRODUCT" != "completed" ]; then
  NEXT="claude → /build-product"
elif [ "$S_PRODUCT" = "completed" ]; then
  NEXT="claude → /review then /approve"
elif [ "$S_PRODUCT" = "approved" ] && [ "$S_MARKETING" != "approved" ] && [ "$S_MARKETING" != "completed" ]; then
  NEXT="claude → /build-marketing"
elif [ "$S_MARKETING" = "completed" ]; then
  NEXT="claude → /review then /approve"
elif [ "$S_MARKETING" = "approved" ] && [ "$S_DESIGN" != "approved" ] && [ "$S_DESIGN" != "completed" ]; then
  NEXT="claude → /build-design"
elif [ "$S_DESIGN" = "completed" ]; then
  NEXT="claude → /review then /approve"
elif [ "$S_DESIGN" = "approved" ] && [ "$S_ARCH" != "approved" ] && [ "$S_ARCH" != "completed" ]; then
  NEXT="claude → /build-architecture"
elif [ "$S_ARCH" = "completed" ]; then
  NEXT="claude → /review then /approve"
elif [ "$S_ARCH" = "approved" ] && [ "$S_PLAN" != "approved" ] && [ "$S_PLAN" != "completed" ]; then
  NEXT="claude → /plan-development"
elif [ "$S_PLAN" = "completed" ]; then
  NEXT="claude → /review then /approve"
elif [ "$S_PLAN" = "approved" ]; then
  NEXT="claude → /dev"
else
  NEXT="all steps completed"
fi

# Print
echo ""
echo -e "  ${BOLD}${CYAN}◆ $PROJECT_NAME — SaaS Engine${RESET}"
echo -e "  ${GRAY}─────────────────────────────────────────${RESET}"
echo ""
echo -e "  $(color $S_RESEARCH)$(icon $S_RESEARCH) research-idea        $S_RESEARCH${RESET}"
echo -e "  $(color $S_IDEA)$(icon $S_IDEA) build-idea           $S_IDEA${RESET}"
echo -e "  $(color $S_PRODUCT)$(icon $S_PRODUCT) build-product        $S_PRODUCT${RESET}"
echo -e "  $(color $S_MARKETING)$(icon $S_MARKETING) build-marketing      $S_MARKETING${RESET}"
echo -e "  $(color $S_DESIGN)$(icon $S_DESIGN) build-design         $S_DESIGN${RESET}"
echo -e "  $(color $S_ARCH)$(icon $S_ARCH) build-architecture   $S_ARCH${RESET}"
echo -e "  $(color $S_PLAN)$(icon $S_PLAN) plan-development     $S_PLAN${RESET}"
echo -e "  $(color $S_DEV)$(icon $S_DEV) dev                  $S_DEV${RESET}"
echo ""
echo -e "  ${GRAY}─────────────────────────────────────────${RESET}"
YELLOW="\033[33m"

# Build document status line
doc_parts="${GREEN}$approved_docs${RESET} approved"
if [ "$reviewed_docs" -gt 0 ]; then
  doc_parts="$doc_parts / ${YELLOW}$reviewed_docs${RESET} reviewed"
fi
doc_parts="$doc_parts / ${CYAN}$draft_docs${RESET} draft"
if [ "$needs_update_docs" -gt 0 ]; then
  doc_parts="$doc_parts / ${YELLOW}$needs_update_docs${RESET} needs_update"
fi
doc_parts="$doc_parts / ${GRAY}$empty_docs${RESET} empty / $total_docs total"

echo -e "  Documents: $doc_parts"
echo ""
echo -e "  ${BOLD}Next:${RESET} $NEXT"
echo ""
