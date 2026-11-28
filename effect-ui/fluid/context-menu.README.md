# ContextMenu

`ContextMenu(h, { key, props, onEmit, ariaLabel, trigger })` renders a native Effect UI context menu. Parent owns `props.open`, selection and checked values. Keep item values and the component key stable.

For contextual actions on several independent targets, supply `renderTrigger(parts)` and decorate each eligible row with native `parts.trigger(h.div.id(stableTargetId))`. The native `ContextMenuParts` type is exported. The fallback `trigger` remains required for simple callers; `renderTrigger` replaces its rendering completely.

Native `RequestedOpen.triggerId` identifies the row for mouse, keyboard and touch opening. Store that identity with `open`, then use it when handling `Picked`. Native context triggers own contextmenu suppression, positioning, Shift+F10/ContextMenu keys, Escape and focus restoration. Render gaps and ineligible content outside those trigger parts: their browser context menu remains untouched. This composition avoids installing a broad contextmenu handler or mirroring native keyboard handling.

The showcase's “Pick what opens it” specimen uses three native file-row triggers and one shared popup. It preserves active-row highlighting while open and records the action with the target filename. Unlike the React source's target-filter predicate, the native composition makes each eligible row a trigger; parent code receives an explicit native trigger ID rather than inspecting a DOM target.

Use `renderRows(parts, row)` to compose native sections and separators or `DropdownSubmenu` under the context menu. Keep submenu open state in the same owner. The showcase exercises a nested Share menu, file targets with a shared popup, and native keyboard opening.
