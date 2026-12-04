/**
 * The public pages' words (EATINSTA_BUSINESS_SITE_DESIGN §7). The drawings' own printed labels
 * live with the drawings; test/claims.test.ts reads both, so neither can say more than the app
 * does today (§4). Plain verbs, sentence case, the owner's own words: bill, KOT, captain, counter,
 * UPI, dues.
 */

export const PRODUCT = 'EatInsta POS IQ';
export const INSIGHTS = 'Eatinsta Insights';

export const HERO = {
  title: 'Billing that doesn’t wait for the internet.',
  lead: 'EatInsta POS IQ runs your counter on an Android phone. Bills, KOTs and printing carry on with no internet, for as long as it’s gone. No computer needed.',
  primary: 'Message us on WhatsApp',
  secondary: 'Sign in to see your sales',
  secondarySignedIn: 'See your sales',
} as const;

export type StoryId = 'offline' | 'kitchen' | 'bill' | 'staff' | 'insights' | 'privacy' | 'backup';

export interface Story {
  title: string;
  body: string[];
  points?: string[];
}

export const STORIES: Record<StoryId, Story> = {
  offline: {
    title: 'No internet? Nothing stops.',
    body: [
      'Every bill and KOT is saved on the counter phone. Captains and the kitchen join it on their own phones, over your restaurant’s Wi-Fi.',
      'The Wi-Fi router is enough. The internet can be off for an hour or a month, and billing won’t notice.',
    ],
    points: ['No computer at the counter', 'No time limit offline', 'Staff phones join with a QR code'],
  },
  kitchen: {
    title: 'Orders reach the right kitchen.',
    body: [
      'Send a KOT and each dish prints at its own kitchen’s printer: tandoor dishes in the tandoor, the rest in the main kitchen. A kitchen phone can show the tickets until they’re served.',
    ],
    points: ['Dine-in at tables, takeaway and delivery', 'Sizes and add-ons on every dish', 'Scan a barcode to add packaged items'],
  },
  bill: {
    title: 'The bill your guests expect.',
    body: [
      'CGST and SGST, or IGST, worked out on every bill, with prices that include tax or add it on top. Service, packing and delivery charges, discounts and round-off are there when you need them.',
      'Your GSTIN and FSSAI number print on the bill, with a UPI QR so guests pay you directly.',
    ],
    points: ['Paid by cash, UPI, card or on account', 'Regulars can pay later, and the app keeps their dues'],
  },
  staff: {
    title: 'Everyone signs in as themselves.',
    body: [
      'Owner, manager, cashier, waiter, kitchen: each person gets their own PIN or password, and sees only what their job needs.',
      'Every void, refund and discount is kept with its reason.',
    ],
    points: ['Five wrong tries lock that person out', 'Roles for stock and delivery staff too'],
  },
  insights: {
    title: 'Today’s sales, from anywhere.',
    body: [
      `Verify with Google in the app and your sales are sent whenever there’s internet. Sign in to ${INSIGHTS} to see today, the last 7 days or the last 30: items, payments, orders, staff, discounts and voids, and tax.`,
    ],
    points: ['Every page says how recent its figures are', 'The app checks that its figures and Eatinsta’s agree'],
  },
  privacy: {
    title: 'Your customers’ details stay with you.',
    body: [
      'Customers’ names, numbers and addresses are never sent to Eatinsta. They stay on the restaurant’s phones and in the backups you make.',
      'Turn sending off whenever you like. You can also have Eatinsta delete the copy it keeps. The bills on your phone are never touched.',
    ],
  },
  backup: {
    title: 'If the phone is lost.',
    body: [
      'Export a backup locked with your own passphrase to wherever you choose, such as Google Drive, and restore it on a new phone. The phone also keeps a locked copy of its own every day.',
      'A recovery code resets the owner’s PIN.',
    ],
  },
};

/**
 * The data receipt (design §4): what reaches Eatinsta, and when, and what is never sent. "Never
 * sent to Eatinsta" is the promise, not "never leaves the phone": customers sync to the staff
 * phones over Wi-Fi and are in the backups the owner exports.
 */
export const DATA_CHECK_IN = [
  'Activation key, store name and phone model',
  'Contact number, if you gave one',
  'Counts of menu items, staff, phones and recent bills',
];

export const DATA_AFTER_VERIFY = [
  'The Google account you verified with',
  'Bills, payments and voids',
  'Your menu and prices',
  'Staff names and roles',
  'Your city and GSTIN',
];

export const DATA_NEVER_SENT = [
  'Customers’ names, numbers and addresses',
  'What customers owe you',
  'Notes on orders',
  'Staff phone numbers, PINs and passwords',
  'Kitchen tickets',
  'Stock',
  'Backups',
  'Your address, FSSAI number and UPI ID',
];

export const NEEDS = {
  title: 'What you need.',
  rows: [
    { what: 'An Android phone', detail: 'Android 7 or newer.' },
    { what: 'A receipt printer, if you print', detail: 'Bluetooth, USB or Wi-Fi thermal printers, or A4 through Android’s print menu.' },
    { what: 'A Wi-Fi router, if staff use their own phones', detail: 'It doesn’t need the internet.' },
    { what: 'The internet, now and then', detail: `Only to send your sales to ${INSIGHTS}.` },
  ],
} as const;

export const GET_STARTED_TITLE = 'Getting started.';

export const STEPS = [
  'Message us on WhatsApp. We send you the app and your restaurant’s activation key.',
  'Install it and set up your menu. No internet needed.',
  'Start billing.',
  'If you like, verify with Google to see your sales here.',
];

export const QUESTIONS_TITLE = 'Questions owners ask.';

export const FAQ: { q: string; a: string }[] = [
  {
    q: 'Is there a time limit without internet?',
    a: 'No. Billing, KOTs, printing and staff phones keep working for as long as the internet is off. If you send your sales to Eatinsta, they go when it comes back.',
  },
  { q: 'Do I need a computer?', a: 'No. Everything runs on the phone at your counter.' },
  {
    q: 'Which phones does it run on?',
    a: 'Android phones with Android 7 or newer. It doesn’t run on iPhones.',
  },
  {
    q: 'Which printers work?',
    a: 'Thermal receipt printers over Bluetooth, USB or Wi-Fi, and A4 printers through Android’s print menu. Send us your printer’s model and we’ll tell you.',
  },
  {
    q: 'How many phones can I use?',
    a: 'The counter phone keeps the restaurant’s data. Captains’ and kitchen phones join it over your Wi-Fi.',
  },
  { q: 'What does it cost?', a: 'Message us on WhatsApp and we’ll tell you about the pilot.' },
  {
    q: 'Where is my data kept?',
    a: `On your counter phone, and on the staff phones that join it. If you verify with Google and leave sending on, your sales also go to Eatinsta, so you can see them on ${INSIGHTS}. Customers’ details are never sent to Eatinsta.`,
  },
  {
    q: 'Can I stop sending my sales?',
    a: 'Yes, any time, from the app. You can also have Eatinsta delete the copy it keeps. The bills on your phone stay exactly as they are.',
  },
  {
    q: 'Can my staff see the takings?',
    a: 'Only if their role allows it. Each person signs in with their own PIN or password.',
  },
];
