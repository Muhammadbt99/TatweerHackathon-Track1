// Tiny helpers to build the page safely.
//
// h('p', { class: 'hint' }, 'Some text') makes <p class="hint">Some text</p>.
// Text always goes in as a text node (never as HTML), so nothing a family
// types can ever turn into code. That is why the app never uses innerHTML.
//
// These functions only touch `document` when you call them, so a file that
// imports them can still be loaded by the Node tests.

const SVG_NS = 'http://www.w3.org/2000/svg';

// Properties that must be set on the element itself, not as attributes
// (for example a checkbox's "checked" or an input's current "value").
const PROPERTIES = new Set(['value', 'checked', 'disabled', 'hidden', 'readOnly', 'selected', 'open']);

function addChildren(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

// Sets attributes, properties and event listeners from one object:
//   { class: 'btn', id: 'x', 'aria-label': 'More', on: { click: fn } }
function setProps(node, props) {
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'on') {
      for (const [type, handler] of Object.entries(value)) node.addEventListener(type, handler);
    } else if (key === 'class') {
      node.setAttribute('class', Array.isArray(value) ? value.filter(Boolean).join(' ') : value);
    } else if (key === 'style' && typeof value === 'object') {
      for (const [name, v] of Object.entries(value)) node.style.setProperty(name, v);
    } else if (PROPERTIES.has(key)) {
      node[key] = value;
    } else {
      node.setAttribute(key, value === true ? '' : String(value));
    }
  }
}

// An HTML element.
export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  setProps(node, props);
  addChildren(node, children);
  return node;
}

// An SVG element (for drawings and icons).
export function svg(tag, props = {}, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  setProps(node, props);
  addChildren(node, children);
  return node;
}

// Empties a box and puts new children in it. Like the browser's own
// replaceChildren, but it skips false/null (so `x && h(...)` works) instead
// of writing the word "false" on the page.
export function fill(node, ...children) {
  node.replaceChildren();
  addChildren(node, children);
  return node;
}

// Shortcut for document.getElementById.
export const byId = (id) => document.getElementById(id);

// Rounds drawing numbers to 1 decimal so the SVG stays short and readable.
export const r1 = (value) => Math.round(value * 10) / 10;
