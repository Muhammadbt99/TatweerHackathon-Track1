// The cards of "What we protect" and where every fact on them comes from.
// No page code here, so it is tested (tests/nature.test.js).
//
// A card is an animal or a place of Al Dhafra's desert or sea, plus one card
// on the threat itself. Each card has fact keys: "nature.<card>.why" (why it
// matters) and "nature.<card>.harm" (how rubbish harms it), both short and
// always shown, and "nature.<card>.more" (more detail, in a fold). The words are in
// strings.en.js and strings.ar.js, written in our own words.
//
// SOURCES has one row per fact and page. A fact can rest on two pages. Each
// row is also a row on the Sources screen (same fields as a figure in
// src/constants.js): its label is the card's title and its value is the
// fact's own sentence, so the screen shows exactly what the card says.
// `where` says where on the page to look and quotes the page's own words.
//
// Facts we looked for and dropped (no page we could open said them):
// houbara bustard, sand gazelle and mangroves harmed by litter, and the
// Marawah reserve being in Al Dhafra (we only say that of Al Yasat).

const CHECKED = '2026-12-12';

// The pages, so each is written once. `short` is shown under the card.
const PAGES = {
  camels: {
    short: 'Wernery and others, 2021, Journal of Camel Practice and Research',
    source: 'Wernery U, Wernery R, Wernery D, Lusher A, Eriksen M, Nixon M (2021). "Fatalities in dromedary camels across the Arabian Peninsula caused by plastic waste". Journal of Camel Practice and Research 28(1): 53-58. Central Veterinary Research Laboratory, Dubai',
    url: 'https://www.camelsandcamelids.com/uploads/journal-manuscript/PG%20053-058%20Fatalities%20in%20dromedary.pdf',
  },
  oryx: {
    short: 'Environment Agency – Abu Dhabi: Arabian Oryx',
    source: 'Environment Agency – Abu Dhabi (EAD), Discover Our Biodiversity: Arabian Oryx',
    url: 'https://ead.gov.ae/en/Discover-Our-Biodiversity/Mammals/Arabian-oryx',
  },
  protectedAreas: {
    short: 'Environment Agency – Abu Dhabi: Protected Areas',
    source: 'Environment Agency – Abu Dhabi (EAD), Sheikh Zayed Protected Areas Network',
    url: 'https://ead.gov.ae/en/Discover-Our-Biodiversity/Sheikh-Zayed-Protected-Areas-Network',
  },
  ghaf: {
    short: 'Environment Agency – Abu Dhabi: Ghaf Tree',
    source: 'Environment Agency – Abu Dhabi (EAD), Discover Our Biodiversity: Ghaf Tree',
    url: 'https://ead.gov.ae/en/Discover-Our-Biodiversity/Plants/Ghaf-Tree',
  },
  camping: {
    short: 'Al Etihad, 21 Dec 2023 (Environment Agency – Abu Dhabi advice)',
    source: 'Al Etihad (English), 21 Dec 2023: "Environment Agency – Abu Dhabi highlights practices to avoid while camping, road-tripping"',
    url: 'https://en.aletihad.ae/amp/news/uae/4451883/environment-agency---abu-dhabi-highlights-practices-to-avoid',
  },
  desertTrips: {
    short: 'Gulf News, 30 Jan 2022 (Environment Agency – Abu Dhabi advice)',
    source: 'Gulf News, updated 30 Jan 2022: "Protect the desert during trips and safaris, Environment Agency Abu Dhabi urges"',
    url: 'https://gulfnews.com/amp/uae/environment/protect-the-desert-during-trips-and-safaris-environment-agency-abu-dhabi-urges-1.85273798',
  },
  greenTurtle: {
    short: 'Environment Agency – Abu Dhabi: Green Turtle',
    source: 'Environment Agency – Abu Dhabi (EAD), Discover Our Biodiversity: Green Turtle',
    url: 'https://ead.gov.ae/en/Discover-Our-Biodiversity/Amphibians-and-Reptiles/Green-Turtle',
  },
  hawksbill: {
    short: 'Environment Agency – Abu Dhabi: Hawksbill Turtle',
    source: 'Environment Agency – Abu Dhabi (EAD), Discover Our Biodiversity: Hawksbill Turtle',
    url: 'https://ead.gov.ae/en/Discover-Our-Biodiversity/Amphibians-and-Reptiles/Hawksbill-Turtle',
  },
  // PubMed and the publisher showed our tools a browser check, so the
  // abstract was read from the US National Library of Medicine's own
  // PubMed record (PMID 39393232), as plain text.
  turtlePlastic: {
    short: 'AlMusallami and others, 2024, Marine Pollution Bulletin',
    source: 'AlMusallami M, Al Ali A, Aljaberi S, Das H, Pavlopoulos K, Muzaffar SB (2024). "Ingestion of marine debris in juvenile sea turtles in Abu Dhabi, United Arab Emirates". Marine Pollution Bulletin 209: 117029. doi:10.1016/j.marpolbul.2024.117029 (PubMed abstract, PMID 39393232)',
    url: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=39393232&rettype=abstract&retmode=text',
  },
  dugong: {
    short: 'Environment Agency – Abu Dhabi: Dugong',
    source: 'Environment Agency – Abu Dhabi (EAD), Discover Our Biodiversity: Dugong',
    url: 'https://ead.gov.ae/en/Discover-Our-Biodiversity/Mammals/Dugong',
  },
  marineAreas: {
    short: 'Visit Abu Dhabi: Marine protected areas',
    source: 'Visit Abu Dhabi (Department of Culture and Tourism – Abu Dhabi): "Marine protected areas"',
    url: 'https://visitabudhabi.ae/en/where-to-go/marine-protected-areas',
  },
  liwaCamp: {
    short: 'CNN Travel, 28 Sep 2022',
    source: 'CNN Travel, 28 Sep 2022: "The man who knows every sand dune in the desert" (Liwa Nights camp)',
    url: 'https://edition.cnn.com/travel/article/abu-dhabi-liwa-nights-glamping',
  },
};

// The cards, in the order a family meets them: the desert first, then the
// sea, then the threat. `drawing` names a small picture in drawings.js.
export const CARDS = [
  { id: 'camel', place: 'desert', drawing: 'camel', facts: ['nature.camel.why', 'nature.camel.harm', 'nature.camel.more'] },
  { id: 'oryx', place: 'desert', drawing: 'oryx', facts: ['nature.oryx.why', 'nature.oryx.harm', 'nature.oryx.more'] },
  { id: 'plants', place: 'desert', drawing: 'tree', facts: ['nature.plants.why', 'nature.plants.harm', 'nature.plants.more'] },
  { id: 'turtle', place: 'sea', drawing: 'turtle', facts: ['nature.turtle.why', 'nature.turtle.harm', 'nature.turtle.more'] },
  { id: 'dugong', place: 'sea', drawing: 'dugong', facts: ['nature.dugong.why', 'nature.dugong.harm', 'nature.dugong.more'] },
  { id: 'threat', place: 'camp', drawing: 'rubbish', facts: ['nature.threat.camp', 'nature.threat.campers', 'nature.threat.winter'] },
];

const row = (card, fact, page, where) => ({
  card,
  labelKey: `nature.${card}.title`,
  valueKey: fact,
  ...PAGES[page],
  where,
  checked: CHECKED,
  basis: 'source',
});

export const SOURCES = [
  // --- camels ---
  row('camel', 'nature.camel.why', 'camels',
    'Page 54: "In the UAE alone, populations of camels have been estimated at over 390,000 (FAO, 2019). Camels are browsing animals with up to 37% of their time in a 24-hour period spent grazing."'),
  row('camel', 'nature.camel.harm', 'camels',
    'Page 54: "In the Central Veterinary Research Laboratory (CVRL) in Dubai, UAE, over 30,000 camels have been observed since 2008, with 300 cases of mortality due to ingesting anthropogenic waste, primarily plastic bags and ropes". The lab is in Dubai, and the camels in this study were found near Dubai, not in Al Dhafra'),
  row('camel', 'nature.camel.more', 'camels',
    'Page 54: "up to 37% of their time in a 24-hour period spent grazing" and "primarily plastic bags and ropes". Same page: "Plastic bags, parts of plastic bottles and caps, plastic ropes used to hold hay bales together, and other plastic utensils accumulate"'),

  // --- Arabian oryx ---
  row('oryx', 'nature.oryx.why', 'oryx',
    'For the 1970s and the 6,900 oryx. Sections "Key threats" and "Abu Dhabi\'s efforts": "the extinction of the species in the wild"; "After the Arabian Oryx was declared extinct in the 1970s"; "The UAE is now home to the largest population of Arabian Oryx in the world, with more than 6900 individuals"'),
  row('oryx', 'nature.oryx.more', 'protectedAreas',
    'For the part about the Empty Quarter. Section "Terrestrial Protected Areas", "Qasr Al Sarab Protected Area": "one of the areas in which the Arabian oryx roams free In the Empty Quarter desert"'),
  row('oryx', 'nature.oryx.harm', 'camels',
    'Page 56 (the paper citing Anajariyya and others, 2008): "In a study of Arabian oryx in the fenced Mahazat as-Sayd Protected Area in Saudi Arabia ... Thirty oryx were captured and contained in the fenced protected area. Within one year, seven died of plastic waste ingestion". This was in Saudi Arabia, not in the UAE'),

  // --- ghaf trees and wild plants ---
  row('plants', 'nature.plants.why', 'ghaf',
    'For the part about the ghaf. Section "Description": "The Ghaf is a drought-tolerant tree, which can remain green even in harsh desert environments.It is essential for the survival of animal and plant species alike. The Ghaf is the national tree of the UAE"'),
  row('plants', 'nature.plants.more', 'camping',
    'For the part about wild plants. Second paragraph: wild plants "serve as key food sources for livestock and places of refuge for animals to escape the heat of the sun"'),
  row('plants', 'nature.plants.more', 'protectedAreas',
    'For the part about Yaw Al Dibsa. Section "Terrestrial Protected Areas": "Yaw Al Dibsa Protected Area: This area is known for being the best representation and last refuge for native flora in the Al Dhafra region."'),
  row('plants', 'nature.plants.harm', 'camping',
    'Last paragraphs: leaving waste behind "causes a variety of negative effects", including "the damage that waste causes to the soil and wildlife"'),

  // --- sea turtles ---
  row('turtle', 'nature.turtle.why', 'greenTurtle',
    'For the part about green turtles. Section "Abu Dhabi\'s efforts": "This turtle is known to forage in UAE waters they occur at particularly high densities in our Marawah Marine Biosphere Reserve where they are protected."'),
  row('turtle', 'nature.turtle.more', 'hawksbill',
    'For the part about hawksbill turtles. Section "IUCN status": "Critically Endangered". Section "Fun facts": "Hawksbill Turtles are the only sea turtles that lay their eggs in the UAE."'),
  row('turtle', 'nature.turtle.harm', 'turtlePlastic',
    'For the numbers (55, 85%, 47). Abstract: "We collected stranded sea turtles from different sites along the Abu Dhabi shoreline" and "All the live turtles (n = 55) passed plastics with their feces, and 85 % of the necropsied turtles (n = 47) had plastics in their gastrointestinal tracks." The turtles were young (juvenile); the paper does not name bottles'),
  row('turtle', 'nature.turtle.harm', 'greenTurtle',
    'That rubbish in the sea is a threat to green turtles. Section "Key threats": "Coastal development, entanglement in abandoned fishing nets, marine debris, pollution and over-exploitation for meat, eggs and shells."'),

  // --- dugongs ---
  row('dugong', 'nature.dugong.why', 'dugong',
    'For the part about seagrass, the 3,000 dugongs and Australia. Sections "Where they\'re found today", "Abu Dhabi\'s efforts" and "Fun facts": "Australia has the largest population of Dugongs, followed by Abu Dhabi."; "We protect population of around 3000 Dugongs, mostly in the waters of Marawah Marine Biosphere Reserve (MMBR) and Al Yasat Marine Protected Area."; "they feed almost exclusively on sea grass"'),
  row('dugong', 'nature.dugong.more', 'dugong',
    'Section "Abu Dhabi\'s efforts": "We protect population of around 3000 Dugongs, mostly in the waters of Marawah Marine Biosphere Reserve (MMBR) and Al Yasat Marine Protected Area."'),
  row('dugong', 'nature.dugong.more', 'marineAreas',
    'For the part about Al Yasat in Al Dhafra. Section "Which marine protected areas can visitors explore in Abu Dhabi?": "Al Yasat Protected Area: Located in Al Dhafra"'),
  row('dugong', 'nature.dugong.harm', 'dugong',
    'Section "Key threats": "Entrapment in abandoned fishing nets, habitat loss, marine pollution and boat collisions."'),

  // --- the threat: rubbish left behind ---
  row('threat', 'nature.threat.camp', 'liwaCamp',
    'Middle of the article: "Before building the camp, he says he hired 60 people to work for two weeks to remove piles of trash left on the site by people camping for previous Liwa festivals." What the camp owner told CNN; not an official count'),
  row('threat', 'nature.threat.campers', 'camels',
    'Page 56: "Desert recreation from campers, hunters, and falconers are responsible for significant loss of plastic waste."'),
  row('threat', 'nature.threat.winter', 'desertTrips',
    'For the part about winter. Quote from the EAD: "Desert adventures are one of the top activities during the winter months, however, we also see an increase in harm to the desert environment during this time"'),
  row('threat', 'nature.threat.winter', 'camping',
    'For the part about plastic bags. Last paragraphs: "Improper disposal of plastic bags also poses a significant threat, as these substances are fatal to wildlife if consumed."'),
];

// Every fact key on the cards, in order.
export const FACT_KEYS = CARDS.flatMap((card) => card.facts);

// The rows behind one card, each page once (for the links under the card).
export function cardPages(cardId) {
  const seen = new Set();
  return SOURCES.filter((s) => s.card === cardId && !seen.has(s.url) && seen.add(s.url));
}
