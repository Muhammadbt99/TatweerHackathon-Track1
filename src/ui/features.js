// Plugs the extra features from src/features/registry.js into the app.
//
// A feature is one object. It can add:
//   strings        { en: {...}, ar: {...} }  its own words, keys "<id>.something"
//   styles         [url]                     its own CSS file(s)
//   resultsWidgets [{ id, render(ctx) }]     something on the Result tab
//
// A broken feature must never break the core app, so a feature with a wrong
// shape is skipped and every render is wrapped in try/catch.

import { addStrings } from '../strings.js';
import { h } from './dom.js';

const isList = (x) => x === undefined || Array.isArray(x);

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
  if (!isList(feature.resultsWidgets)) problems.push('resultsWidgets must be a list');
  for (const widget of feature.resultsWidgets ?? []) {
    if (typeof widget?.id !== 'string' || typeof widget?.render !== 'function') problems.push('each widget needs an id and a render(ctx) function');
  }
  return problems;
}

// Collects every feature's additions into one object the screens can use.
// Problems are returned (and shown in the console) instead of crashing.
export function loadFeatures(features) {
  const loaded = { ids: [], resultsWidgets: [], styles: [], problems: [] };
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
    loaded.resultsWidgets.push(...(feature.resultsWidgets ?? []));
    loaded.styles.push(...(feature.styles ?? []));
  }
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
