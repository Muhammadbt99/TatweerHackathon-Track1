// "Report a rubbish spot" in English. Every key starts with "report.".
// strings.ar.js has the same keys. The kinds of rubbish use the core
// words "litter.*" (src/lang/en.js).

export default {
  // --- the menu and the card on the Camp tab ---
  'report.menu': 'Report a rubbish spot',
  'report.card': 'Saw rubbish left behind? Report it',
  'report.count': 'Messages made on this phone: {n}',

  // --- the screen ---
  'report.title': 'Report a rubbish spot',
  'report.lede': 'Saw rubbish left behind at a camp spot? Write a short message and send it yourself.',
  'report.noLocation': 'No photo and no location: you pick the area. The app never sends anything by itself.',
  'report.area': 'Where was it?',
  'report.kinds': 'What kind of rubbish? Pick all you saw.',
  'report.amount': 'Roughly how much?',
  'report.date': 'When did you see it?',
  'report.dateHint': 'Today, or up to {n} days ago.',
  'report.note': 'A landmark (you can leave this empty)',
  'report.noteHint': 'For example: behind the big dune, past the second car park. Please don\'t write names or phone numbers. Up to {n} letters.',
  'report.preview': 'Your message',
  'report.previewEmpty': 'Pick the area, the kind and how much, and your message shows here.',
  'report.send': 'Send the message',
  'report.sendHint': 'Your phone opens its share menu or WhatsApp. You pick the chat, a family group, a friend or someone who can help, and press send.',
  'report.copy': 'Copy the message',
  'report.copied': 'Message copied. Paste it into a chat.',
  'report.shared': 'Shared. Thank you for passing it on.',
  'report.openedWhatsApp': 'WhatsApp opened. Pick a chat and press send.',
  'report.saveFailed': 'The message is ready, but it could not be added to the list on this phone.',

  // --- what is wrong in the form ---
  'report.err.area': 'Please choose an area.',
  'report.err.kinds': 'Please pick at least one kind.',
  'report.err.amount': 'Please choose one.',
  'report.err.date': 'Pick a day from the last {n} days, not after today.',

  // --- who else can help ---
  'report.whoTitle': 'Telling the authorities yourself',
  'report.whoNoLink': 'Refill Camp is a school project. It has no link with any authority, and no authority asked for these messages.',
  'report.whoCall': 'To report it to the government yourself, you can call the Abu Dhabi Government Contact Centre on {phone}.',
  'report.whoForm': 'The Environment Agency - Abu Dhabi also has a form on its website for reporting an environmental violation:',
  'report.checked': 'Checked {date}',

  // --- the list on this phone ---
  'report.past': 'Messages made on this phone',
  'report.pastHint': 'We can\'t tell if a message was really sent: you press send yourself.',
  'report.clear': 'Clear this list',
  'report.clearSure': 'Clear the list of messages on this phone? The messages you sent stay in your chats.',
  'report.cleared': 'List cleared.',
  'report.privacy': 'Only the area, the kinds, the amount and the date are kept on this phone, never the landmark. "Delete all my data" removes them.',

  // --- the areas (the weather check's 6 places) ---
  'report.area.liwa': 'Liwa / Tal Moreeb',
  'report.area.madinat-zayed': 'Madinat Zayed',
  'report.area.ruwais': 'Ruwais',
  'report.area.mirfa': 'Al Mirfa',
  'report.area.sila': 'Sila',
  'report.area.al-dhafra': 'Somewhere else in Al Dhafra',

  // --- how much ---
  'report.amount.few': 'A few pieces',
  'report.amount.bag': 'About one bag\'s worth',
  'report.amount.lot': 'A lot, more than a few bags',

  // --- the message ---
  'report.msg.title': 'Rubbish left behind in Al Dhafra',
  'report.msg.where': 'Where: {area}',
  'report.msg.near': 'Near: {note}',
  'report.msg.what': 'What: {kinds}',
  'report.msg.amount': 'How much: {amount}',
  'report.msg.when': 'Seen on: {date}',
  'report.msg.footer': 'We saw this while camping and are passing it on. Written with Refill Camp, a school project.',

  // --- the Sources screen ---
  'report.src.contact.label': 'Phone number shown on "Report a rubbish spot"',
  'report.src.contact.value': '800555',
  'report.src.contact.note': 'The Abu Dhabi Government Contact Centre. The Environment Agency - Abu Dhabi lists it as the phone number of all its offices, including Madinat Zayed in Al Dhafra. We have no agreement with them.',
  'report.src.waste.label': 'Abu Dhabi Government Contact Centre for waste',
  'report.src.waste.value': '800555 or the TAMM app',
  'report.src.waste.note': 'Abu Dhabi City Municipality asks people to use it for bulky waste. It shows the contact centre takes waste requests; it is not a page about camps.',
  'report.src.form.label': 'Form for reporting an environmental violation',
  'report.src.form.value': 'Environment Agency - Abu Dhabi website',
  'report.src.form.note': 'A form on the agency\'s own website. The screen links to it; the app sends nothing to it.',
  'report.src.noNumber.label': 'Who the message goes to',
  'report.src.noNumber.value': 'The chat you pick',
  'report.src.noNumber.note': 'We found no official WhatsApp number for reporting rubbish in Al Dhafra, so the app has no number built in. You pick the chat and press send.',
  'report.src.note.label': 'Longest landmark note',
  'report.src.note.value': '{v} letters',
  'report.src.note.note': 'Enough for a landmark. Longer text is cut, and phone numbers and emails are taken out of it.',
};
