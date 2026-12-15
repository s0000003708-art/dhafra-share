# Dhafra Share v2: design and build brief (14 December 2026)

## Why v2

v1 only showed a maker's shop and a standing order. It did not answer:

- how makers reach people;
- how makers see who looked at their goods;
- how a catalog stays real and open all year.

Its motion was decorative. v2 is the full marketplace, from first visit to repeat order.

## The journey

1. **Discover.** A visitor scans a stall card QR at the Liwa festival (`/c/S01`). Anyone can also browse the catalog (`/`).
2. **Catalog.** Each product has one of three honest availability modes:
   - **Ready now**: real stock count; it goes down on order and back up on cancel or decline.
   - **Made to order**: lead time in days.
   - **Seasonal**: months; outside the season it cannot be bought, only followed.
3. **Buy.** The bag splits into one order per maker. Delivery options:

   | Mode | Fee | Handling |
   |---|---|---|
   | Collect in Al Dhafra | free | none |
   | City pickup | AED 12 | AED 8 |
   | Door | AED 30 | AED 8 |

   Fees are pilot estimates. The buyer pays each maker directly, by her pay link or in cash. The app never holds money.
4. **Occasions.** Standing orders reserve a capped share of a maker's batch for:
   - Ramadan
   - Eid al-Fitr
   - Eid al-Adha
   - National Day

   Before each occasion the buyer confirms, changes or skips. It is never over-promised.
5. **Connect.** Every order has its own message thread. Buyers can ask before buying, follow a maker, or ask to be told when a product is back. The maker sees followers and can message them on WhatsApp. The app sends no messages on its own.
6. **Trust.** Order status runs new → accepted → paid → sent → received. Only received orders can be reviewed. A "Met at her stall" seal is given by the operator after an in-person check.
7. **Insights.** The maker studio counts, anonymously:
   - shop and product views, and unique visitors per day;
   - where visitors came from (stall QR, shared link or marketplace);
   - adds to bag, orders and conversion;
   - followers and repeat customers;
   - paid revenue by month, top products and cities.
8. **Operate.** The operator console mints stall cards, verifies makers, and lists the weekly shipments and occasion boxes by city.
9. **Count.** `/count` shows public impact for the judges. Verified, self-joined and Test makers are kept apart.

## Privacy

- A buyer's number is shared only with the maker they order from or message, after a consent tick.
- Buyers can delete their details at any time.
- View counts use a daily hash of a random device id and keep no personal data.
- Pages are noindex.

## System

- **Colour:** sand paper #f6f3ee, surface white, ink #1d1b18, palm green #1f5a4b (primary), date brown #8b5a2b (accent).
- **Type and language:** system UI type with an Arabic system stack. English and Arabic throughout; Arabic is right-to-left.
- **Illustration:** original line icons per goods kind on soft sand tiles until makers add photos. No stock photos, no fake people or reviews.

## Motion contract (public/motion.js)

- **Page arrival:** 8px fade-up, plus a View Transition that carries the product photo from its card into the product page.
- **Scroll reveal:** once, with a 55ms stagger.
- **Feedback:**
  - bag badge pop and toast on add to bag;
  - quantity roll;
  - error nudge.
- **Sheets:** slide from the bottom on phones, from the side on desktop.
- **Controls:** segmented control and tab underline glide.
- **Charts:** bars grow and key figures count up, once.
- **Success:** the check mark draws itself.
- **Reduced motion:** final states at once. No decorative loops.

## Build

- Node `http` server with no framework.
- Storage is two JSON documents (`db`, `stats`) with optimistic ETag writes and retry, plus photos. On Vercel they live in private Vercel Blob; locally in `data/`.
- `npm test` runs the full API journey.
- `node scripts/admin.js seed` adds three sample makers, all marked Test.
