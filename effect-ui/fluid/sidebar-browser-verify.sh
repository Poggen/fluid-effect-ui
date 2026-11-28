#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
AB=./node_modules/.bin/agent-browser
SESSION=sidebar-native-verification
ab() { "$AB" --session "$SESSION" "$@"; }
trap 'ab close >/dev/null 2>&1 || true' EXIT
ab open http://127.0.0.1:5425/sidebar-browser.html
ab eval 'const c=document.querySelector("[data-sidebar=content]"), f=document.querySelector("[data-sidebar=footer]"), h=document.querySelector("[data-sidebar=header]"); if(!c||!f||!h)throw Error("missing layout"); const before=[h.getBoundingClientRect().top,f.getBoundingClientRect().bottom]; if(c.scrollHeight<=c.clientHeight)throw Error("content not bounded"); c.scrollTop=500; const after=[h.getBoundingClientRect().top,f.getBoundingClientRect().bottom];if(JSON.stringify(before)!==JSON.stringify(after)||c.scrollTop!==500)throw Error("header/footer scroll regression"); c.scrollTop=0; JSON.stringify({contentHeight:c.clientHeight,contentScrollHeight:c.scrollHeight,fixedHeaderFooter:true})'
ab focus 'a[data-value=overview]'
ab press ArrowDown
ab eval 'if(document.activeElement?.innerText!=="People")throw Error("disabled link was not skipped"); "vertical arrow navigation passed"'
ab find role button click --name 'Account menu'
ab press Escape
ab eval 'if(document.activeElement?.getAttribute("aria-label")!=="Account menu")throw Error("Escape did not restore focus"); "menu focus restore passed"'
ab press ArrowDown
ab press ArrowDown
ab press Enter
ab eval 'if(document.querySelector("#status")?.textContent!=="sign-out")throw Error("keyboard action was not dispatched"); "menu keyboard action passed"'
ab find role button click --name 'Collapse sidebar'
ab eval 'if(document.querySelector("aside")?.getAttribute("data-state")!=="collapsed"||document.querySelector("nav"))throw Error("collapse did not remove content"); "collapse passed"'
ab press Space
ab eval 'if(document.querySelector("aside")?.getAttribute("data-state")!=="expanded"||!document.querySelector("nav"))throw Error("Space did not reopen"); "keyboard reopen passed"'
ab find role button click --name 'Account menu'
ab find role button click --name Outside
ab wait --fn 'document.querySelector("[role=menu]") === null'
ab eval 'if(document.querySelector("[role=menu]"))throw Error("outside press did not dismiss"); "outside dismissal passed"'
