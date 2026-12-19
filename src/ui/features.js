// Plugs the extra features from src/features/registry.js into the app.
//
// A feature is one object. It can add:
//   strings        { en: {...}, ar: {...} }  its own words, keys "<id>.something"
//   styles         [url]                     its own CSS file(s)
//   resultsWidgets [{ id, render(ctx) }]     something on the Result tab
//   planWidgets    [{ id, render(ctx) }]     something on the Plan tab, under the weather
//                                            choice. ctx.planForm has read() (the plan now,
//                                            or null) and setWeather('normal' | 'hot'). Call
//                                            them later (on a tap), not inside render.
//   sourcesNotes   [{ id, render(ctx) }]     a credit line on the Numbers and sources page
//   campWidgets    [{ id, render(ctx) }]     something on the Camp tab, under the taps
//                                            ctx.onCampTap(fn) calls fn({ key, delta, total })
//                                            after each tap on the jug or the bottle.
//   tapWidgets     [{ id, render(ctx) }]     the same, but right under the two big taps
//   campAlerts     [{ id, render(ctx) }]     a warning at the top of the Camp tab, above the taps
//                                            (only when there is a trip; ctx.trip is it)
//   screens        [screen]                  whole screens of its own, opened by
//                                            "#<screen id>" (same shape as src/screens/*.js;
//                                            ids must start with the feature id). A screen
//                                            with open: true works before consent (for
//                                            judges and a demo-day audience).
//   menuItems      [{ screen, iconName, labelKey }]  a row in the menu that opens one
//   sources        [{ labelKey, valueKey, noteKey, value, source, url, where, checked, basis }]
//                                            extra rows on the Sources screen (same fields
//                                            as a figure in src/constants.js)
//
// A broken feature must never break the core app, so a feature with a wrong
// shape is skipped and every render is wrapped in try/catch.

import { addStrings } from '../strings.js';
import { h } from './dom.js';

const isList = (x) => x === undefined || Array.isArray(x);

// The places on the core screens where a feature can add a widget.
export const WIDGET_SLOTS = ['resultsWidgets', 'planWidgets', 'sourcesNotes', 'campWidgets', 'tapWidgets', 'campAlerts'];

// Checks one feature. Returns a list of problems in plain words (empty = fine).
export function featureProblems(feature) {
  if (!feature || typeof feature !== 'object') return ['the feature is not an object'];
  if (!/^[a-z][a-z0-9-]*$/.test(String(feature.id))) return [`id "${String(feature.id)}" must be lowercase letters, numbers and dashes`];
  const problems = [];
  for (const [lang, table] of Object.entries(feature.strings ?? {})) {
    for (const [key, text] of Object.entries(table ?? {})) {
      if (!key.startsWith(`${feature.id}.`)) problems.push(`string "${key}" (${lang}) must start with "${feature.id}."`);
      if (typeof text !== 'string' || !text.trim()) problems.push(`string "${key}" (${lang}) is empty`);
    }
  }
  if (!isList(feature.styles)) problems.push('styles must be a list of addresses');
  for (const slot of WIDGET_SLOTS) if (!isList(feature[slot])) problems.push(`${slot} must be a list`);
  if (!isList(feature.screens)) problems.push('screens must be a list');
  if (!isList(feature.menuItems)) problems.push('menuItems must be a list');
  for (const screen of feature.screens ?? []) {
    if (typeof screen?.id !== 'string' || !screen.id.startsWith(feature.id)) problems.push(`screen "${screen?.id}" must have an id starting with "${feature.id}"`);
    if (typeof screen?.render !== 'function') problems.push(`screen "${screen?.id}" needs a render(ctx) function`);
    if (!['morning', 'night', 'sunrise', 'same'].includes(screen?.time)) problems.push(`screen "${screen?.id}" needs a time: morning, night, sunrise or same`);
    if (typeof screen?.titleKey !== 'string') problems.push(`screen "${screen?.id}" needs a titleKey`);
  }
  const screenIds = (feature.screens ?? []).map((s) => s?.id);
  for (const item of feature.menuItems ?? []) {
    if (!screenIds.includes(item?.screen)) problems.push(`menu item must open one of this feature's screens (got "${item?.screen}")`);
    if (typeof item?.labelKey !== 'string') problems.push('each menu item needs a labelKey');
  }
  if (!isList(feature.sources)) problems.push('sources must be a list');
  for (const row of feature.sources ?? []) {
    for (const key of ['labelKey', 'valueKey']) {
      if (typeof row?.[key] !== 'string' || !row[key].startsWith(`${feature.id}.`)) problems.push(`source row: ${key} must start with "${feature.id}."`);
    }
    if (typeof row?.source !== 'string' || !row.source) problems.push('source row: needs a source name');
    if (row?.url && !/^https:\/\//.test(row.url)) problems.push('source row: url must start with https://');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row?.checked ?? '')) problems.push('source row: checked must be a date like 2026-12-08');
    if (!['source', 'team choice'].includes(row?.basis)) problems.push('source row: basis must be "source" or "team choice"');
  }
  for (const slot of WIDGET_SLOTS) {
    for (const widget of feature[slot] ?? []) {
      if (typeof widget?.id !== 'string' || typeof widget?.render !== 'function') problems.push('each widget needs an id and a render(ctx) function');
    }
  }
  return problems;
}

// Collects every feature's additions into one object the screens can use.
// Problems are returned (and shown in the console) instead of crashing.
export function loadFeatures(features) {
  const loaded = { ids: [], resultsWidgets: [], planWidgets: [], sourcesNotes: [], campWidgets: [], tapWidgets: [], campAlerts: [], styles: [], screens: [], menuItems: [], sources: [], problems: [] };
  for (const feature of features) {
    const problems = featureProblems(feature);
    if (problems.length > 0) {
      loaded.problems.push(...problems.map((p) => `${feature?.id ?? '?'}: ${p}`));
      continue; // skip a broken feature, keep the app working
    }
    loaded.ids.push(feature.id);
    for (const [lang, table] of Object.entries(feature.strings ?? {})) {
      for (const key of addStrings(lang, table)) loaded.problems.push(`${feature.id}: string "${key}" already exists`);
    }
    for (const slot of WIDGET_SLOTS) loaded[slot].push(...(feature[slot] ?? []));
    loaded.screens.push(...(feature.screens ?? []));
    loaded.menuItems.push(...(feature.menuItems ?? []));
    loaded.styles.push(...(feature.styles ?? []));
    loaded.sources.push(...(feature.sources ?? []));
  }
  // A widget may carry `order` (default 0): lower comes first. Same order:
  // the order of FEATURES (sort is stable).
  for (const slot of WIDGET_SLOTS) loaded[slot].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return loaded;
}

// Adds each feature's CSS file to the page. Resolves when they have loaded
// (or after a short wait), so features don't flash unstyled.
export function addFeatureStyles(urls, waitMs = 1500) {
  const loads = urls.map((href) => new Promise((resolve) => {
    const link = h('link', { rel: 'stylesheet', href });
    link.addEventListener('load', resolve);
    link.addEventListener('error', resolve);
    document.head.append(link);
  }));
  return Promise.race([Promise.all(loads), new Promise((resolve) => { setTimeout(resolve, waitMs); })]);
}

// Draws every widget of a list. One that fails is left out.
export function renderWidgets(widgets, ctx) {
  return widgets.map((widget) => {
    try {
      return widget.render(ctx);
    } catch (err) {
      console.error(`Widget "${widget.id}" failed`, err);
      return null;
    }
  }).filter(Boolean);
}
