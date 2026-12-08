// The seven core screens, in the order of a trip. Each one lives in its own
// file in this folder. Features add more screens through the registry.

import welcome from './welcome.js';
import plan from './plan.js';
import before from './before.js';
import trip from './trip.js';
import after from './after.js';
import results from './results.js';
import sources from './sources.js';

export const CORE_SCREENS = [welcome, plan, before, trip, after, results, sources];
