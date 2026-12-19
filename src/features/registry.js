// THE FEATURE LIST: extra features that plug in to the core app.
//
// To add one: make a folder src/features/<your-id>/ with an index.js
// (src/features/share-card/ shows how), add two lines here, then run
// "npm run precache" and "npm test".

import shareCard from './share-card/index.js';
import order from './order/index.js';
import board from './board/index.js';
import avalanche from './avalanche/index.js';
import kits from './kits/index.js';
import history from './history/index.js';
import leave from './leave/index.js';
import pack from './pack/index.js';
import weather from './weather/index.js';
import station from './station/index.js';
import plastic from './plastic/index.js';
import report from './report/index.js';
import nature from './nature/index.js';
import emergency from './emergency/index.js';
import why from './why/index.js';
import guests from './guests/index.js';
import starter from './starter/index.js';
import crew from './crew/index.js';

export const FEATURES = [shareCard, order, board, avalanche, kits, history, leave, pack, weather, station, plastic, report, nature, emergency, why, guests, starter, crew];
