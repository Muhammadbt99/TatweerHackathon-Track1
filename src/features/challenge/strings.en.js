// The camp challenge's English words. Every key starts with "challenge.".
// strings.ar.js has the same keys in Arabic (a draft for review).
//
// Wording rule (see badges.js): never praise a SMALL number of bottles.
// Praise counting, using the jugs, finishing and honesty.

export default {
  // The "My badges" screen (#challenge-badges)
  'challenge.title': 'My badges',
  'challenge.intro': 'Earn badges by planning your water, counting during the trip and finishing it. Kids can be the family\'s counters!',
  'challenge.rule': 'Badges are for counting, using the big jugs and finishing. They never depend on how many bottles you used, so count every bottle honestly.',
  'challenge.demoNote': 'Example badges. In example mode nothing is saved.',
  'challenge.thisTrip': 'This trip ({code}): {n} of {total} badges',
  'challenge.allTrips': 'All your trips together: {n} of {total} badges',
  'challenge.noTrip': 'Start a trip to begin earning badges.',
  'challenge.planLink': 'Plan your water',
  'challenge.gridTitle': 'All the badges',
  'challenge.earned': 'Earned',
  'challenge.earnedOn.one': 'Earned on {n} trip',
  'challenge.earnedOn.other': 'Earned on {n} trips',
  'challenge.locked': 'Not yet',
  'challenge.howLabel': 'How to earn it:',
  'challenge.camelFact': 'Why camels? Plastic rubbish hurts them. Since 2008, a vet lab in Dubai has checked more than 30,000 camels from the region. In 300 of them, examined after they died, it found big lumps of rubbish in the stomach, mostly plastic bags and rope (Eriksen et al. 2021).',
  'challenge.camelSource': 'Source: see the Sources screen',

  // The box on the "On the trip" screen
  'challenge.tripTitle': 'Camp challenge',
  'challenge.progress': '{n} of {total} badges',
  'challenge.next': 'Next badge: {name}',
  'challenge.allDone': 'You have every badge on this trip. Well done!',
  'challenge.newOne': 'New badge: {name}!',
  'challenge.newMany': 'New badges: {names}!',
  'challenge.seeAll': 'See all my badges',
  'challenge.progressFills': '{have} of {need} fills so far',
  'challenge.progressDays': '{have} of {need} days so far',
  'challenge.progressSteps': '{have} of {need} steps done',

  // The box on the Results screen
  'challenge.resultsTitle': 'Badges from this trip',
  'challenge.newTag': 'New',
  'challenge.thanks': 'Thank you for counting. Honest numbers, big or small, are what make the test work.',

  // The ten badges: name, what it was for, and how to earn it.
  'challenge.badge.planner.name': 'Planner',
  'challenge.badge.planner.what': 'You made a water plan with big jugs.',
  'challenge.badge.planner.how': 'Make a water plan on the Plan screen.',
  'challenge.badge.honest.name': 'Honest count',
  'challenge.badge.honest.what': 'You answered the questions about your last trip, and said how sure you are.',
  'challenge.badge.honest.how': 'Answer the questions about your last trip. A rough guess is fine, as long as you say it is a guess.',
  'challenge.badge.jug-crew.name': 'Jug crew',
  'challenge.badge.jug-crew.what': 'You started your trip with big water jugs.',
  'challenge.badge.jug-crew.how': 'When your trip starts, open the "On the trip" screen.',
  'challenge.badge.first-pour.name': 'First pour',
  'challenge.badge.first-pour.what': 'You counted your first fill from a big jug.',
  'challenge.badge.first-pour.how': 'Fill a cup or bottle from a big jug, then press + on the jug counter.',
  'challenge.badge.day-counter.name': 'Day counter',
  'challenge.badge.day-counter.what': 'You counted on a day of your trip.',
  'challenge.badge.day-counter.how': 'Press + on a counter during your trip. Every small water bottle and every jug fill counts.',
  'challenge.badge.refill-regular.name': 'Refill regular',
  'challenge.badge.refill-regular.what': 'You counted {n} fills from the big jugs.',
  'challenge.badge.refill-regular.how': 'Count {n} fills from the big jugs.',
  'challenge.badge.every-day.name': 'Every-day counter',
  'challenge.badge.every-day.what': 'You counted on every day of your trip.',
  'challenge.badge.every-day.how': 'Press + on a counter on each day of your trip, from the first day to the last.',
  'challenge.badge.bin-check.name': 'Bin check',
  'challenge.badge.bin-check.what': 'You counted the empty water bottles in your rubbish at the end.',
  'challenge.badge.bin-check.how': 'At the end, count the empty small water bottles in your rubbish and type the number on the After screen. Any number earns this badge, even a big one.',
  'challenge.badge.trip-complete.name': 'Trip complete',
  'challenge.badge.trip-complete.what': 'You answered the questions after your trip.',
  'challenge.badge.trip-complete.how': 'Answer the questions on the After screen.',
  'challenge.badge.camel-friend.name': 'Camel friend',
  'challenge.badge.camel-friend.what': 'You did every step of a whole trip.',
  'challenge.badge.camel-friend.how': 'Do every step of one trip: the plan, the last-trip questions, counting on the trip, the bin check and the after-trip questions.',

  // Rows on the Sources screen
  'challenge.srcCamelLabel': 'Camels found with lumps of rubbish in the stomach (Camel friend badge)',
  'challenge.srcCamelValue': '{v} camels, out of more than 30,000 checked since 2008',
  'challenge.srcCamelNote': 'Examined after they died by the Central Veterinary Research Laboratory in Dubai (some were skeletons found in the desert). The lumps were mostly plastic bags and rope. The paper does not name bottles, so we never say bottles caused it.',
  'challenge.srcFillsLabel': 'Fills for the Refill regular badge',
  'challenge.srcFillsValue': '{v} fills from a big jug',
  'challenge.srcFillsNote': 'Our own choice, so the badge can be earned on a short trip. It is not a health figure.',
};
