// Plugs the features from src/features/registry.js into the app.
//
// A feature is one object (see src/features/example/index.js). It can add:
//   strings        { en: {...}, ar: {...} }  its own words, keys "<id>.something"
//   styles         [url]                     its own CSS file(s)
//   planWidgets    [{ id, render(ctx) }]     boxes under the water plan
//   tripWidgets    [{ id, render(ctx) }]     boxes on the "On the trip" screen
//   resultsWidgets [{ id, render(ctx) }]     boxes on the Results screen
//   screens        [{ id, titleKey, render(ctx), nav, iconName, needsTrip }]
//                                            whole new screens, each with its own #link
//   onTripFinished(ctx)                      runs once when a trip is finished
//   sources        [{ labelKey, valueKey, noteKey, source, url, where, checked, basis }]
//                                            extra rows on the Sources screen
//
// A broken feature must never break the core app, so every feature call is
// wrapped in try/catch and a feature with a wrong shape is skipped.

import { addStrings } from '../strings.js';
import { h } from './dom.js';

export const WIDGET_SLOTS = ['planWidgets', 'tripWidgets', 'resultsWidgets'];
const ID_PATTERN = /^[a-z][a-z0-9-]*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isFn = (x) => typeof x === 'function';
const isList = (x) => x === undefined || Array.isArray(x);

// Checks one feature. Returns a list of problems in plain words (empty = fine).
export function featureProblems(feature, { takenScreenIds = [] } = {}) {
  const problems = [];
  if (!feature || typeof feature !== 'object') return ['the feature is not an object'];
  const { id } = feature;
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
    return [`id "${String(id)}" must be lowercase letters, numbers and dashes`];
  }
  const prefix = `${id}.`;

  for (const [lang, table] of Object.entries(feature.strings ?? {})) {
    for (const [key, text] of Object.entries(table ?? {})) {
      if (!key.startsWith(prefix)) problems.push(`string "${key}" (${lang}) must start with "${prefix}"`);
      if (typeof text !== 'string' || !text.trim()) problems.push(`string "${key}" (${lang}) is empty`);
    }
  }
  if (!isList(feature.styles) || (feature.styles ?? []).some((s) => typeof s !== 'string')) {
    problems.push('styles must be a list of addresses');
  }
  for (const slot of WIDGET_SLOTS) {
    if (!isList(feature[slot])) problems.push(`${slot} must be a list`);
    for (const widget of feature[slot] ?? []) {
      if (typeof widget?.id !== 'string' || !isFn(widget?.render)) problems.push(`${slot}: each widget needs an id and a render(ctx) function`);
    }
  }
  if (!isList(feature.screens)) problems.push('screens must be a list');
  for (const screen of feature.screens ?? []) {
    const sid = screen?.id;
    if (typeof sid !== 'string' || !(sid === id || sid.startsWith(`${id}-`))) {
      problems.push(`screen "${String(sid)}" must be called "${id}" or start with "${id}-"`);
    } else if (takenScreenIds.includes(sid)) {
      problems.push(`screen "${sid}" is already used`);
    }
    if (!isFn(screen?.render)) problems.push(`screen "${String(sid)}" needs a render(ctx) function`);
    if (typeof screen?.titleKey !== 'string' || !screen.titleKey.startsWith(prefix)) {
      problems.push(`screen "${String(sid)}" needs a titleKey starting with "${prefix}"`);
    }
  }
  if (feature.onTripFinished !== undefined && !isFn(feature.onTripFinished)) {
    problems.push('onTripFinished must be a function');
  }
  if (!isList(feature.sources)) problems.push('sources must be a list');
  for (const row of feature.sources ?? []) {
    for (const key of ['labelKey', 'valueKey']) {
      if (typeof row?.[key] !== 'string' || !row[key].startsWith(prefix)) problems.push(`source row: ${key} must start with "${prefix}"`);
    }
    if (typeof row?.source !== 'string' || !row.source) problems.push('source row: needs a source name');
    if (row?.url && !/^https:\/\//.test(row.url)) problems.push('source row: url must start with https://');
    if (!DATE_PATTERN.test(row?.checked ?? '')) problems.push('source row: checked must be a date like 2026-12-08');
    if (!['source', 'team choice'].includes(row?.basis)) problems.push('source row: basis must be "source" or "team choice"');
  }
  return problems;
}

// Collects every feature's additions into one object the screens can use.
// Problems are returned (and shown in the console) instead of crashing.
export function loadFeatures(features, { coreScreenIds = [] } = {}) {
  const loaded = {
    ids: [],
    planWidgets: [],
    tripWidgets: [],
    resultsWidgets: [],
    screens: [],
    afterTrip: [],
    sources: [],
    styles: [],
    problems: [],
  };
  const taken = [...coreScreenIds];
  for (const feature of features) {
    const problems = featureProblems(feature, { takenScreenIds: taken });
    if (problems.length > 0) {
      loaded.problems.push(...problems.map((p) => `${feature?.id ?? '?'}: ${p}`));
      continue; // skip a broken feature, keep the app working
    }
    loaded.ids.push(feature.id);
    for (const [lang, table] of Object.entries(feature.strings ?? {})) {
      for (const key of addStrings(lang, table)) loaded.problems.push(`${feature.id}: string "${key}" already exists`);
    }
    for (const slot of WIDGET_SLOTS) {
      for (const widget of feature[slot] ?? []) loaded[slot].push({ ...widget, featureId: feature.id });
    }
    for (const screen of feature.screens ?? []) {
      loaded.screens.push({ ...screen, featureId: feature.id });
      taken.push(screen.id);
    }
    if (feature.onTripFinished) loaded.afterTrip.push({ featureId: feature.id, run: feature.onTripFinished });
    for (const row of feature.sources ?? []) loaded.sources.push({ ...row, featureId: feature.id });
    loaded.styles.push(...(feature.styles ?? []));
  }
  return loaded;
}

// Adds each feature's CSS file to the page. Resolves when they have loaded
// (or after a short wait), so features don't flash unstyled.
export function addFeatureStyles(urls, waitMs = 1500) {
  const loads = urls.map((href) => new Promise((resolve) => {
    const link = h('link', { rel: 'stylesheet', href, 'data-feature-style': '' });
    link.addEventListener('load', resolve);
    link.addEventListener('error', resolve);
    document.head.append(link);
  }));
  return Promise.race([Promise.all(loads), new Promise((resolve) => { setTimeout(resolve, waitMs); })]);
}

// Draws the widgets of one slot. Returns a box with them, or null if none
// drew anything. ctx is passed to each widget's render().
export function renderWidgets(widgets, ctx) {
  const nodes = [];
  for (const widget of widgets) {
    try {
      const node = widget.render(ctx);
      if (node) nodes.push(h('div', { class: 'widget', 'data-feature': widget.featureId, 'data-widget': widget.id }, node));
    } catch (err) {
      console.error(`Feature "${widget.featureId}" widget "${widget.id}" failed`, err);
    }
  }
  return nodes.length > 0 ? h('div', { class: 'widgets' }, nodes) : null;
}

// Runs every feature's onTripFinished. One failing feature can't stop the others.
export function runAfterTrip(hooks, ctx) {
  for (const hook of hooks) {
    try {
      hook.run(ctx);
    } catch (err) {
      console.error(`Feature "${hook.featureId}" onTripFinished failed`, err);
    }
  }
}
