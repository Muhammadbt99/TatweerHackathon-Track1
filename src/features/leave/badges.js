// The badges a trip earned (see tripBadges in record.js), drawn as a row of
// small chips. Used on the Result tab and in the trip history.

import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { t } from '../../strings.js';

const ICONS = { fewer: 'bottle', goal: 'check', bags: 'trash', clean: 'tent' };

export function badgeList(ids) {
  return h('ul', { class: 'badges', 'aria-label': t('leave.badge.title') },
    ids.map((id) => h('li', { class: ['badge', `badge-${id}`] }, icon(ICONS[id]), h('span', {}, t(`leave.badge.${id}`)))));
}
