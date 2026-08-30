/** Copy for the marketing product and segment pages. */

export interface MarketingPage {
  slug: string;
  eyebrow: string;
  title: string;
  intro: string;
  bullets: string[];
  features: { title: string; body: string }[];
  stat?: { value: string; label: string };
  quote?: { quote: string; name: string; role: string; restaurant: string };
}

export const PRODUCT_PAGES: Record<string, MarketingPage> = {
  pos: {
    slug: 'pos',
    eyebrow: 'Point of Sale',
    title: 'A POS that keeps up with the room',
    intro:
      'Built for restaurant service, not adapted from retail. Fire courses, move a check between tables, split by seat, and settle without walking back to a station.',
    bullets: [
      'Works offline — orders and card payments keep going',
      'Menu changes take effect on every device at once',
      'Split by seat, by item, or evenly, in one screen',
      '86 an item from anywhere and it drops from online ordering too',
    ],
    features: [
      { title: 'Coursing and firing', body: 'Hold, fire and re-fire by course. The kitchen sees the timing you intended, not the order things were typed in.' },
      { title: 'Table management', body: 'A live floor plan with open check totals, server assignments and turn times on every table.' },
      { title: 'Handheld ordering', body: 'Take the whole order and the payment at the table. Fewer trips, faster turns, more accurate tickets.' },
      { title: 'Kitchen display', body: 'Tickets routed by station with prep timers and bump-bar support. Replace the printer, or run both.' },
      { title: 'Manager controls', body: 'Voids, comps and discounts sit behind a PIN, and every one of them lands in an audit trail.' },
      { title: 'Quick PIN login', body: 'Staff sign in with a four-digit code. Sales and tips attach to the right person automatically.' },
    ],
    stat: { value: '9 sec', label: 'Median time to ring an item' },
    quote: {
      quote: 'The offline mode saved a Friday for us. The internet went down at seven and nobody in the dining room noticed.',
      name: 'Ray Okonkwo',
      role: 'Owner',
      restaurant: 'Harborline',
    },
  },
  'online-ordering': {
    slug: 'online-ordering',
    eyebrow: 'Online Ordering',
    title: 'Your ordering page, not a marketplace',
    intro:
      'Guests order from a page that carries your name and your menu, and the ticket lands in the kitchen like any other. No commission, and the guest data stays yours.',
    bullets: [
      'Zero commission on direct orders',
      'One menu — change it once, it updates everywhere',
      'Guests become contacts you can actually market to',
      'Delivery, pickup and curbside, with scheduling',
    ],
    features: [
      { title: 'Kitchen-direct tickets', body: 'Online orders print and display exactly like an order rung at the terminal. No tablet farm to babysit.' },
      { title: 'Real-time availability', body: '86 an item on the floor and it disappears online in the same second.' },
      { title: 'Scheduled ordering', body: 'Guests can order ahead for a specific time. Prep queues stay level instead of spiking.' },
      { title: 'Order tracking', body: 'A live status page for every guest, so the phone stops ringing with "is it ready yet".' },
      { title: 'Delivery controls', body: 'Set radius, fee and minimum. Dispatch through your own drivers or a delivery partner.' },
      { title: 'Guest capture', body: 'Every order builds your list — email, phone, order history — ready for a campaign.' },
    ],
    stat: { value: '0%', label: 'Commission on direct orders' },
  },
  payments: {
    slug: 'payments',
    eyebrow: 'Payments',
    title: 'One rate, and the math already agrees',
    intro:
      'Card processing built into the same system that takes the order, so payouts, tips and sales reconcile themselves. No third-party statement to decode.',
    bullets: [
      'Flat rate on every card — no interchange surprises',
      'Next-business-day deposits',
      'Tips reconciled to the right server automatically',
      'Chargeback responses handled for you',
    ],
    features: [
      { title: 'Integrated tipping', body: 'On-screen tipping at the terminal, on the handheld, and online — all flowing into one tip pool report.' },
      { title: 'Split tenders', body: 'Any mix of cards, cash and gift cards on one check, with the balance always visible.' },
      { title: 'Fast refunds', body: 'Full or partial refunds from the order screen, behind manager approval, with a reason on the record.' },
      { title: 'Gift cards', body: 'Sell, reload and redeem at the terminal or online. Balances live in the same ledger as everything else.' },
      { title: 'Deposit reporting', body: 'Every deposit ties back to the exact orders behind it. Reconciliation stops being a guessing game.' },
      { title: 'Security', body: 'Card data never touches your network. PCI scope stays where it belongs.' },
    ],
    stat: { value: 'Next day', label: 'Deposits, standard' },
  },
  payroll: {
    slug: 'payroll',
    eyebrow: 'Payroll & Team',
    title: 'From clock-in to paycheck without re-entry',
    intro:
      'Staff clock in at the terminal. Those hours become the schedule variance, the labor cost line, the tip pool and the payroll run — with nothing typed twice.',
    bullets: [
      'Time clock lives on the POS staff already use',
      'Labor cost updates live against sales',
      'Tip pooling by rule, not by spreadsheet',
      'Overtime flagged before it happens, not after',
    ],
    features: [
      { title: 'Scheduling', body: 'Build the schedule against forecast sales, then watch actual labor track it through the shift.' },
      { title: 'Time clock', body: 'PIN clock-in with break tracking and manager edits that leave an audit trail.' },
      { title: 'Tip pooling', body: 'Distribute by hours, by role or by percentage. The rule runs itself every close.' },
      { title: 'Labor reporting', body: 'Labor as a percentage of sales, by day and by daypart, per employee.' },
      { title: 'Onboarding', body: 'Add a team member, set their role and hourly rate, and they can clock in on the next shift.' },
      { title: 'Role permissions', body: 'Eight roles from owner to read-only. People see exactly what their job needs.' },
    ],
    stat: { value: '4 hrs', label: 'Saved per week on close-out' },
  },
  marketing: {
    slug: 'marketing',
    eyebrow: 'Marketing & Loyalty',
    title: 'Campaigns built from what guests actually ordered',
    intro:
      'Your guest list, order history and loyalty balances live in the same system as the POS — so an audience is a filter, not an export.',
    bullets: [
      'Segment by spend, visits, recency or items ordered',
      'Email and SMS from one composer',
      'Points that redeem at the terminal and online',
      'Attribution back to real orders',
    ],
    features: [
      { title: 'Audiences', body: 'Lapsed guests, top spenders, first-timers, loyalty members — each one a live segment, not a stale list.' },
      { title: 'Campaigns', body: 'Compose, schedule and send. Opens, clicks and the revenue behind them land on the same screen.' },
      { title: 'Loyalty', body: 'Points accrue on every check automatically and redeem anywhere you take an order.' },
      { title: 'Gift cards', body: 'Digital and physical, sold at the terminal or online, redeemable across every location.' },
      { title: 'Win-back', body: 'Catch guests who have not been in for sixty days, before they forget you entirely.' },
      { title: 'Reporting', body: 'Revenue per campaign, tied to the orders it produced.' },
    ],
    stat: { value: '12x', label: 'Median return on campaign spend' },
  },
  reporting: {
    slug: 'reporting',
    eyebrow: 'Reporting',
    title: 'The numbers, before the question gets stale',
    intro:
      'Sales, labor, product mix and payments come from one ledger, so the reports agree with each other — and with the bank.',
    bullets: [
      'Live sales as the shift runs',
      'Product mix with margin per item',
      'Labor percentage against real sales',
      'Compare locations side by side',
    ],
    features: [
      { title: 'Sales overview', body: 'Gross, net, tax, tips and discounts for any range, with the change against the previous period.' },
      { title: 'Dayparts', body: 'Sales by hour, so you staff the rush you actually have instead of the one you remember.' },
      { title: 'Product mix', body: 'Quantity, sales, cost and margin for every item — the fastest way to find what is not paying rent.' },
      { title: 'Labor', body: 'Hours and cost per employee, and labor as a percentage of sales for the same window.' },
      { title: 'Server performance', body: 'Checks, sales, average check and tips per server.' },
      { title: 'Payment mix', body: 'Card, cash and gift card totals with refunds, matched to deposits.' },
    ],
    stat: { value: 'Live', label: 'Updated as orders close' },
  },
};

export const SEGMENT_PAGES: Record<string, MarketingPage> = {
  'full-service': {
    slug: 'full-service',
    eyebrow: 'Full Service',
    title: 'For dining rooms with real service',
    intro:
      'Coursing, table management and split checks that hold up on a full Saturday, plus handhelds so servers stay in the room.',
    bullets: [
      'Live floor plan with open check totals',
      'Course firing and holds',
      'Split by seat, item or evenly',
      'Auto-gratuity for large parties',
    ],
    features: [
      { title: 'Table service', body: 'Open a check to a table, move it, merge it, or transfer it to another server without reopening anything.' },
      { title: 'Coursing', body: 'Hold and fire by course so the kitchen works to your timing, not the order of entry.' },
      { title: 'Seat-level detail', body: 'Every item ties to a seat, which makes splitting the check at the end trivial.' },
      { title: 'Reservations', body: 'Bookings tied to tables and guest profiles, visible on the same floor plan.' },
      { title: 'Bar tabs', body: 'Open, hold and transfer tabs from the bar to a table without re-ringing.' },
      { title: 'Server reporting', body: 'Sales, average check and tips per server, per shift.' },
    ],
  },
  'quick-service': {
    slug: 'quick-service',
    eyebrow: 'Quick Service',
    title: 'Built for line speed',
    intro:
      'Fewer taps per ticket, kiosks that upsell on their own, and a kitchen display that keeps the line honest.',
    bullets: ['Fast item entry', 'Self-order kiosks', 'Drive-thru support', 'Order-ready notifications'],
    features: [
      { title: 'Speed screens', body: 'Your top items on one screen with modifiers one tap away.' },
      { title: 'Kiosks', body: 'Self-order terminals that suggest add-ons every single time, without needing a person to do it.' },
      { title: 'Kitchen display', body: 'Tickets by station with timers, so nothing sits.' },
      { title: 'Guest paging', body: 'Text guests when the order is up instead of shouting a number.' },
      { title: 'Drive-thru', body: 'Separate order and pickup stations with their own ticket queue.' },
      { title: 'Throughput reporting', body: 'Tickets per hour and average prep time, by daypart.' },
    ],
  },
  'cafe-bakery': {
    slug: 'cafe-bakery',
    eyebrow: 'Cafés & Bakeries',
    title: 'Morning rush, handled',
    intro: 'Grab-and-go, retail items, pre-orders and a loyalty program that regulars actually use.',
    bullets: ['Fast repeat orders', 'Retail and packaged goods', 'Pre-order for pickup', 'Loyalty on every visit'],
    features: [
      { title: 'Repeat orders', body: 'Regulars re-order their usual in two taps, online or at the counter.' },
      { title: 'Retail items', body: 'Beans, merchandise and packaged goods live on the same menu with their own tax treatment.' },
      { title: 'Pre-orders', body: 'Guests order the night before for a set pickup time.' },
      { title: 'Loyalty', body: 'Points on every purchase, redeemable without an app download.' },
      { title: 'Catering orders', body: 'Large pre-orders with lead times and deposits.' },
      { title: 'Waste tracking', body: 'End-of-day counts on baked goods, feeding tomorrow’s production list.' },
    ],
  },
  'bar-nightclub': {
    slug: 'bar-nightclub',
    eyebrow: 'Bars & Nightclubs',
    title: 'Fast rounds, clean tabs',
    intro: 'Pre-authorized tabs, quick re-rounds, and pour tracking that shows where the liquor actually went.',
    bullets: ['Card pre-auth on tabs', 'One-tap re-rounds', 'Tab transfers', 'Pour cost reporting'],
    features: [
      { title: 'Tabs', body: 'Pre-auth a card, name the tab, and keep it open across bartenders and shift changes.' },
      { title: 'Re-rounds', body: 'Repeat the last round on a tab with a single tap.' },
      { title: 'Fast bar layout', body: 'Wells, calls and premiums laid out for speed rather than for a menu hierarchy.' },
      { title: 'Pour cost', body: 'Inventory depletion against sales, so shrinkage shows up while it still matters.' },
      { title: 'Cover charge', body: 'Door sales and covers on the same ledger as the bar.' },
      { title: 'Late-night close', body: 'Close-out that handles a service day crossing midnight without splitting the numbers.' },
    ],
  },
  pizza: {
    slug: 'pizza',
    eyebrow: 'Pizzerias',
    title: 'Built for the way pizza is actually ordered',
    intro: 'Half-and-half, per-topping pricing, delivery dispatch and a make-line display that keeps up.',
    bullets: ['Half-and-half toppings', 'Per-size pricing', 'Driver dispatch', 'Make-line display'],
    features: [
      { title: 'Split toppings', body: 'Left, right and whole pricing that comes out right without mental math.' },
      { title: 'Size-based pricing', body: 'Every size carries its own price and its own topping cost.' },
      { title: 'Delivery dispatch', body: 'Assign drivers, batch runs and track what is out on the road.' },
      { title: 'Make-line', body: 'Tickets by station so the line builds in the right order.' },
      { title: 'Online ordering', body: 'The full modifier tree, faithfully, on your own ordering page.' },
      { title: 'Driver reporting', body: 'Runs, mileage and tips per driver.' },
    ],
  },
  'fine-dining': {
    slug: 'fine-dining',
    eyebrow: 'Fine Dining',
    title: 'Precision service, quietly supported',
    intro: 'Coursing, seat-level tracking, wine service and guest notes that make a returning guest feel known.',
    bullets: ['Course-by-course firing', 'Seat-level ordering', 'Guest preference notes', 'Reservation integration'],
    features: [
      { title: 'Coursing', body: 'Fire each course on the captain’s call, with the kitchen seeing exactly what is coming.' },
      { title: 'Seat tracking', body: 'Every item mapped to a seat so the runner never has to ask.' },
      { title: 'Guest profiles', body: 'Allergies, preferences and past visits attached to the reservation.' },
      { title: 'Wine service', body: 'By-the-glass depletion tracked against bottle inventory.' },
      { title: 'Tasting menus', body: 'Fixed menus with per-guest substitutions handled cleanly.' },
      { title: 'Discreet handhelds', body: 'Settle at the table without a terminal trip breaking the service.' },
    ],
  },
};
