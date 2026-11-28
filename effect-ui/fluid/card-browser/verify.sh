#!/usr/bin/env bash
set -euo pipefail
composition_session=$(bunx --no-install agent-browser session id --scope worktree --prefix composition-parity)
browser=(bunx --no-install agent-browser --session "$composition_session")
trap '"${browser[@]}" close >/dev/null' EXIT
assert_js() {
  "${browser[@]}" eval "$1" --json | jq -e '.success == true and .data.result == true' >/dev/null
}
"${browser[@]}" open "${COMPOSITION_PROBE_URL:-http://127.0.0.1:5427}"
"${browser[@]}" focus 'button[aria-label="Select card"]'
"${browser[@]}" press Space
assert_js 'JSON.parse(document.querySelector("output").textContent).count === 1'
"${browser[@]}" find role button click --name 'Inner action'
assert_js 'JSON.parse(document.querySelector("output").textContent).count === 2'
"${browser[@]}" click 'button[aria-label="Dismiss"]'
assert_js 'document.querySelector("[data-slot=card]") === null && JSON.parse(document.querySelector("output").textContent).count === 2'
"${browser[@]}" find label Name click
assert_js 'document.activeElement.name === "name" && document.activeElement.getAttribute("aria-describedby").split(" ").every(id=>document.getElementById(id))'
# Tab from the native field reaches the tooltip trigger; focus-visible opens immediately.
"${browser[@]}" press Tab
"${browser[@]}" wait --fn 'document.querySelector("[popover]").matches(":popover-open")'
assert_js 'document.activeElement.getAttribute("aria-label") === "Save report" && document.querySelector("[role=tooltip]").textContent.includes("Save report")'
"${browser[@]}" press Escape
"${browser[@]}" wait --fn '!document.querySelector("[popover]").matches(":popover-open")'
# A second hover opens after the configured delay; activating closes it.
"${browser[@]}" find role button hover --name 'Save report'
"${browser[@]}" wait --fn 'document.querySelector("[popover]").matches(":popover-open")'
"${browser[@]}" find role button click --name 'Save report'
"${browser[@]}" wait --fn '!document.querySelector("[popover]").matches(":popover-open")'
"${browser[@]}" find role button click --name 'Toggle tooltip mount'
assert_js 'document.querySelector("[popover]") === null'
"${browser[@]}" press Escape
"${browser[@]}" find role button click --name 'Toggle tooltip mount'
assert_js 'document.querySelectorAll("[popover]").length === 1'
"${browser[@]}" find role button click --name 'Dismiss notice'
assert_js 'document.querySelector("[data-slot=banner]") !== null && JSON.parse(document.querySelector("output").textContent).bannerOpen'
"${browser[@]}" find role button click --name 'Accept banner dismiss'
"${browser[@]}" find role button click --name 'Dismiss notice'
"${browser[@]}" wait --fn 'document.querySelector("[data-slot=banner]") === null'
assert_js 'JSON.parse(document.querySelector("output").textContent).bannerExited === 1'
"${browser[@]}" find role button click --name 'Reopen banner'
"${browser[@]}" wait --fn 'document.querySelector("[data-slot=banner]") !== null'
assert_js 'document.querySelector("[data-slot=banner]").getAttribute("role") === "alert" && document.querySelector("[data-slot=banner]").hasAttribute("data-described")'
# Reopen during an unfinished exit: stale completion must not remove the new banner.
"${browser[@]}" eval 'new Promise(resolve => { document.querySelector("button[aria-label=\"Dismiss notice\"]").click(); requestAnimationFrame(() => requestAnimationFrame(() => { [...document.querySelectorAll("button")].find(b=>b.textContent === "Reopen banner").click(); resolve(true) })) })'
"${browser[@]}" wait --fn 'getComputedStyle(document.querySelector("[data-slot=banner]").parentElement).opacity === "1"'
assert_js 'JSON.parse(document.querySelector("output").textContent).bannerOpen && document.querySelector("[data-slot=banner]") !== null'
printf '%s\n' 'PASS: card Space/independent-action/dismiss, native field label/describedby, tooltip focus/Escape/hover/click/unmount/remount, banner controlled-refusal/exit/reopen'
