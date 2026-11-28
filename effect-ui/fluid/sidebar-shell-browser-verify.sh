#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
AB=./node_modules/.bin/agent-browser
SESSION=sidebar-shell-verification
ab() { "$AB" --session "$SESSION" "$@"; }
trap 'ab close >/dev/null 2>&1 || true' EXIT
ab open http://127.0.0.1:5427/sidebar-shell-browser.html
ab set viewport 1280 720
ab eval 'document.cookie="sidebar_state=true; path=/"'
ab open http://127.0.0.1:5427/sidebar-shell-browser.html
ab wait --fn 'document.querySelector("[data-sidebar-panel]")?.getBoundingClientRect().width === 256'
ab eval 'if(document.querySelector("[data-slot=sidebar-inset]").getBoundingClientRect().x!==256)throw Error("inset16rem regression"); "16rem inset passed"'
ab find role button click --name 'Select team'
ab wait --fn 'document.querySelector("a[aria-current=page]")?.innerText === "Team costs"'
ab eval 'if(!document.querySelector("[data-nav-selection]")?.style.transform)throw Error("route plane missing"); "shared route plane passed"'
ab focus 'a[data-value="/"]'
ab press ArrowDown
ab eval 'if(document.activeElement?.innerText!=="People")throw Error("native nav arrow lost"); "native arrow focus with shared motion passed"'
ab mouse move 252 200
ab mouse down left
ab mouse move 312 200
ab mouse up left
ab eval 'if(document.querySelector("[data-sidebar-panel]").getBoundingClientRect().width!==316)throw Error("resize failed"); "resize256→316 passed"'
ab mouse move 312 200
ab mouse down left
ab mouse move 0 200
ab wait --fn 'document.querySelector("[data-slot=sidebar-wrapper]")?.getAttribute("data-sidebar-open") === "false"'
ab mouse move 250 200
ab mouse up left
ab wait --fn 'document.querySelector("[data-slot=sidebar-wrapper]")?.getAttribute("data-sidebar-open") === "true"'
ab eval 'if(document.querySelector("[data-sidebar-panel]").getBoundingClientRect().width!==254)throw Error("drag flip width wrong"); "collapse/reopen during captured drag passed"'
ab click '[data-sidebar="trigger"]'
ab mouse move 2 180
ab wait --fn 'document.querySelector("[data-slot=sidebar-wrapper]")?.getAttribute("data-sidebar-peeking") === "true"'
ab eval 'if(document.querySelector("[data-slot=sidebar-wrapper]").getAttribute("data-sidebar-open")!=="false")throw Error("peek pinned sidebar"); "hover peek passed"'
ab mouse move 700 400
ab mouse down left
ab mouse up left
ab wait --fn 'document.querySelector("[data-slot=sidebar-wrapper]")?.getAttribute("data-sidebar-peeking") === "false"'
ab focus '[data-sidebar-peek-strip]'
ab wait --fn 'document.querySelector("[data-slot=sidebar-wrapper]")?.getAttribute("data-sidebar-peeking") === "true"'
ab press Tab
ab eval 'if(document.activeElement?.innerText!=="Overview")throw Error("keyboard peek cannot enter nav"); "keyboard-focus peek passed"'
ab press Escape
ab wait --fn 'document.querySelector("[data-slot=sidebar-wrapper]")?.getAttribute("data-sidebar-peeking") === "false"'
ab focus '#outside'
ab press '['
ab wait --fn 'document.querySelector("[data-slot=sidebar-wrapper]")?.getAttribute("data-sidebar-open") === "true"'
ab click '[data-sidebar="trigger"]'
ab open http://127.0.0.1:5427/sidebar-shell-browser.html
ab wait --fn 'document.querySelector("[data-slot=sidebar-wrapper]")?.getAttribute("data-sidebar-open") === "false"'
ab set viewport 390 844
ab wait --fn '!document.querySelector("[data-slot=sidebar]")'
ab click '[data-sidebar="trigger"]'
ab wait --fn 'Boolean(document.querySelector("[data-sidebar-mobile-panel][data-open]"))'
ab focus '[aria-label="Account menu"]'
ab press Tab
ab eval 'if(document.activeElement?.innerText!=="Overview")throw Error("mobile focus escaped"); "mobile modal trap passed"'
ab press Escape
ab wait --fn 'document.activeElement?.getAttribute("data-sidebar") === "trigger" && !document.querySelector("[data-sidebar-mobile-panel]")'
ab click '[data-sidebar="trigger"]'
ab wait --fn 'Math.abs(document.querySelector("[data-sidebar-mobile-panel][data-open]")?.getBoundingClientRect().x) < 0.5'
ab click 'a[data-value="/people"]'
ab wait --fn '!document.querySelector("[data-sidebar-mobile-panel]")'
ab eval 'if(location.hash!=="#people")throw Error("mobile link did not navigate"); "mobile route closes modal; Escape restores trigger passed"'
ab set viewport 1280 720
ab wait --fn 'Boolean(document.querySelector("[data-slot=sidebar]"))'
ab set media dark reduced-motion
ab focus '#outside'
ab press '['
ab wait --fn 'document.querySelector("[data-slot=sidebar-wrapper]")?.getAttribute("data-sidebar-open") === "true"'
ab eval 'if(Math.abs(document.querySelector("[data-slot=sidebar]").getBoundingClientRect().width-256)>0.5)throw Error("reduced motion width did not settle"); "reduced-motion instant layout passed"'
