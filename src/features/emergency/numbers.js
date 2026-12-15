// The emergency numbers, and where they come from. No page code, so tested.
//
// All from one page, checked on the date below. The numbers work from
// anywhere in the UAE; SAEED (minor accidents, roadside help) covers Abu
// Dhabi and the northern emirates.

export const SOURCE = {
  title: 'Essential emergency and support helplines in the UAE',
  site: 'Gulf News, 21 Jan 2025',
  url: 'https://gulfnews.com/living-in-uae/safety-security/essential-emergency-and-support-helplines-in-the-uae-1.500020223',
  checked: '2026-12-15',
};

// In the order a camping family is most likely to need them. `dial` is
// what the phone calls; `shown` is how the number is written on screen.
export const NUMBERS = [
  { id: 'police', dial: '999', shown: '999' },
  { id: 'ambulance', dial: '998', shown: '998' },
  { id: 'fire', dial: '997', shown: '997' },
  { id: 'rescue', dial: '995', shown: '995' },
  { id: 'coastguard', dial: '996', shown: '996' },
  { id: 'roadside', dial: '80072233', shown: '800 72233' },
];
