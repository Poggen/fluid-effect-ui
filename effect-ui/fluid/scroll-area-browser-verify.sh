#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
AB=./node_modules/.bin/agent-browser
SESSION=scroll-area-native-verification
ab() { "$AB" --session "$SESSION" "$@"; }
trap 'ab close >/dev/null 2>&1 || true' EXIT
ab open http://127.0.0.1:5426/scroll-area-browser.html
ab wait --fn 'document.querySelector("[aria-label=\"Vertical records\"]")?.tabIndex === 0'
ab eval 'const v=document.querySelector("[aria-label=\"Vertical records\"]"),h=document.querySelector("[aria-label=\"Horizontal records\"]"),s=document.querySelector("[aria-label=\"Short records\"]"); if(v.clientHeight!==254||v.scrollHeight!==1624||getComputedStyle(v).overflowX!=="hidden"||getComputedStyle(h).overflowY!=="hidden"||s.tabIndex!==-1)throw Error("viewport sizing, axis clipping or short-content Tab regression"); if(getComputedStyle(v).maskImage==="none")throw Error("missing fade"); "254px viewport/1624px content, axis clipping, masks and Tab eligibility passed"'
ab focus '[aria-label="Vertical records"]'
ab press PageDown
ab wait --fn 'document.querySelector("[aria-label=\"Vertical records\"]").scrollTop > 0'
ab eval 'const viewport=document.querySelector("[aria-label=\"Vertical records\"]");if(getComputedStyle(document.querySelector("[data-scroll-divider=start]")).opacity!=="1")throw Error("start divider missing");viewport.scrollTop=0; "keyboard scroll and divider passed"'
ab mouse move 280 90
ab mouse down left
ab mouse move 280 220
ab mouse up left
ab eval 'if(document.querySelector("[aria-label=\"Vertical records\"]").scrollTop<500)throw Error("thumb drag failed"); "thumb drag passed"'
ab focus '[aria-label="Horizontal records"]'
ab press ArrowRight
ab wait --fn 'document.querySelector("[aria-label=\"Horizontal records\"]").scrollLeft > 0'
ab find role button click --name 'Toggle areas'
ab eval 'if(document.querySelector("[data-slot=scroll-area]"))throw Error("unmount failed"); "unmount passed"'
ab find role button click --name 'Toggle areas'
ab wait --fn 'document.querySelector("[aria-label=\"Vertical records\"]")?.tabIndex === 0'
ab eval 'if(document.querySelector("[aria-label=\"Vertical records\"]").scrollTop!==0)throw Error("new mount inherited stale scroll"); "fresh mount passed"'
