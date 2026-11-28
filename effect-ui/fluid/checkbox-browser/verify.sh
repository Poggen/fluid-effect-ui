#!/usr/bin/env bash
set -euo pipefail
# Start this fixture's Vite server first; URL may target an equivalent mounted fixture.
choice_session=$(bunx --no-install agent-browser session id --scope worktree --prefix checkbox-parity)
browser=(bunx --no-install agent-browser --session "$choice_session")
trap '"${browser[@]}" close >/dev/null' EXIT
assert_js() {
  "${browser[@]}" eval "$1" --json | jq -e '.success == true and .data.result == true' >/dev/null
}
"${browser[@]}" open "${CHOICE_PROBE_URL:-http://127.0.0.1:5417}"
assert_js 'document.querySelector("#terms").indeterminate && !document.querySelector("#terms").checked && !document.querySelector("form").checkValidity()'
"${browser[@]}" find role button click --name Accepting
"${browser[@]}" find role checkbox click --name 'Accept terms'
assert_js 'document.querySelector("#terms").indeterminate && !document.querySelector("#terms").checked'
"${browser[@]}" find role button click --name Rejecting
"${browser[@]}" focus '#terms'
"${browser[@]}" press Space
assert_js '!document.querySelector("#terms").indeterminate && document.querySelector("#terms").checked && document.querySelector("form").checkValidity()'
"${browser[@]}" focus 'input[value=ssd]'
"${browser[@]}" press ArrowDown
assert_js 'document.activeElement.getAttribute("aria-label") === "HDD" && document.activeElement.checked && JSON.stringify([...new FormData(document.querySelector("form"))]) === JSON.stringify([["terms","yes"],["storage","hdd"]])'
# Regression: cancellation by a listener registered AFTER the component mount.
"${browser[@]}" eval 'document.querySelector("form").addEventListener("reset",e=>e.preventDefault(),{once:true})'
"${browser[@]}" find role button click --name Reset
assert_js 'document.querySelector("#terms").checked && document.querySelector("input[value=hdd]").checked'
"${browser[@]}" find role button click --name Reset
assert_js 'document.querySelector("#terms").indeterminate && !document.querySelector("#terms").checked && document.querySelector("input[value=ssd]").checked'
"${browser[@]}" focus '#readonly'
"${browser[@]}" press Space
assert_js '!document.querySelector("#readonly").checked'
printf '%s\n' 'PASS: mixed/rejected/Space/required/FormData/disabled-arrow-skip/canceled-reset/reset/read-only'
