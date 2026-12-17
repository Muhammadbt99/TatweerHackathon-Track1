// "Strong wind today": a card at the top of the Camp tab when today's
// strongest gust, in the forecast already saved on this phone (by the
// weather box on the Plan tab), is at or over the wind line (50 km/h, see
// the weather feature's sources). It turns the forecast into one thing to
// do now: tie the rubbish bags shut and weigh them down.
//
// It never goes online: at camp there is often no signal, so it only reads
// what the Plan tab saved. No town picked, no forecast, or no gust for
// today: no card. Advice only; it never changes the trip.

import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { t, formatNumber } from '../../strings.js';
import {
  SAVED_KEY, PICK_KEY, isSavedForecast, isSavedPick, dubaiToday, isWindy, roundKmh, townForRegion, townById,
} from '../weather/forecast.js';

// How far wind can carry plastic from camp spots: the same number and
// source as the weather box (Wernery, "Plastic can travel 100km on the wind").
export const PLASTIC_WIND_KM = 100;

// Which town's forecast to read: the town picked in the weather box, else
// the answer to "Where do you usually camp?" when it is in Al Dhafra.
export function campTown(pick, trip) {
  if (isSavedPick(pick)) return pick.town;
  const town = townForRegion(trip?.baseline?.campRegion);
  return townById(town) ? town : null;
}

// Today's gust in km/h when it is at or over the line, else null.
export function windToday(saved, town, today) {
  if (!isSavedForecast(saved) || !town) return null;
  const days = saved.towns?.[town];
  if (!Array.isArray(days)) return null;
  const day = days.find((d) => d?.date === today);
  return day && isWindy(day.gustKmh) ? day.gustKmh : null;
}

export function windCard(ctx) {
  if (!ctx.trip?.code || ctx.trip?.end) return null;
  const town = campTown(ctx.keys.get(PICK_KEY, null), ctx.trip);
  const gust = windToday(ctx.keys.get(SAVED_KEY, null), town, dubaiToday());
  if (gust === null) return null;
  const speed = t('weather.kmh', { n: formatNumber(roundKmh(gust), 0) });
  return h('section', { class: 'leave-wind', id: 'leave-wind', role: 'note', 'aria-labelledby': 'leave-wind-title' },
    icon('warn', { className: 'leave-wind-icon' }),
    h('div', { class: 'leave-wind-words' },
      h('h3', { id: 'leave-wind-title' }, t('leave.wind.title', { speed })),
      h('p', {}, t('leave.wind.text', { km: formatNumber(PLASTIC_WIND_KM, 0) }))));
}
