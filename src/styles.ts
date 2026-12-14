export const css = `
/* Composer pill popover: favorites list + manage row. */
.ofc-menu {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 236px;
  max-width: 320px;
  padding: 2px;
}
.ofc-menu-heading {
  padding: 4px 8px 3px;
  font-size: 0.72em;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.55;
}
.ofc-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  padding: 7px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.ofc-menu-item:hover {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.ofc-menu-item:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 40%, transparent);
  outline-offset: -2px;
}
.ofc-menu-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  opacity: 0.62;
}
.ofc-menu-text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.ofc-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
}
.ofc-menu-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.9em;
  font-weight: 550;
}
.ofc-menu-desc {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.78em;
  opacity: 0.62;
}
.ofc-menu-note {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 7px 8px;
  font-size: 0.84em;
  opacity: 0.68;
}
.ofc-menu-error {
  color: color-mix(in srgb, #e5484d 80%, currentColor);
  opacity: 1;
}
.ofc-menu-sep {
  height: 1px;
  margin: 3px 2px;
  background: color-mix(in srgb, currentColor 12%, transparent);
}
.ofc-link-button {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}
.ofc-link-button:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 40%, transparent);
  outline-offset: 2px;
  border-radius: 3px;
}
/* Manage favorites dialog. */
.ofc-manager {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 300px;
}
.ofc-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
}
.ofc-search {
  flex: 1 1 auto;
  min-width: 0;
}
.ofc-filter {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.88em;
  white-space: nowrap;
  cursor: pointer;
}
.ofc-filter .ofc-check {
  margin: 0;
}
.ofc-list {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-x: hidden;
  overflow-y: auto;
  max-height: min(48vh, 330px);
  margin: 0 -6px;
  padding: 0 6px;
}
.ofc-option {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 7px 8px;
  border-radius: 6px;
  cursor: pointer;
}
.ofc-option:hover {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.ofc-check {
  appearance: none;
  -webkit-appearance: none;
  box-sizing: border-box;
  flex: none;
  display: grid;
  place-content: center;
  width: 16px;
  height: 16px;
  margin: 2px 0 0;
  border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
  border-radius: 4px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.ofc-check:checked {
  border-color: currentColor;
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.ofc-check:checked::after {
  content: "";
  width: 8px;
  height: 4px;
  border-left: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: translateY(-1px) rotate(-45deg);
}
.ofc-check:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 45%, transparent);
  outline-offset: 2px;
}
.ofc-option-body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ofc-option-name {
  font-size: 0.92em;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.ofc-option-desc {
  font-size: 0.82em;
  line-height: 1.35;
  opacity: 0.65;
  overflow-wrap: anywhere;
}
.ofc-note {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 4px;
  font-size: 0.88em;
  opacity: 0.7;
}
.ofc-note-detail {
  font-size: 0.9em;
  opacity: 0.7;
  overflow-wrap: anywhere;
}
.ofc-section-title {
  margin-top: 8px;
  padding: 4px 8px 0;
  font-size: 0.74em;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.6;
}
.ofc-section-desc {
  padding: 2px 8px 4px;
  font-size: 0.8em;
  opacity: 0.58;
}
.ofc-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
}
.ofc-count {
  font-size: 0.85em;
  opacity: 0.65;
}
`
