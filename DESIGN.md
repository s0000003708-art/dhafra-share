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

   Fees are pilot estimates. The buyer pays each maker directly. The app never holds, moves or processes money.
4. **Pay.** At checkout the buyer picks a method for each maker:
   - **Pay link**: offered only if the maker set one. After the maker accepts, the order page shows the link and an "I've paid" button with an optional reference (up to 40 characters). This is a claim only.
   - **Cash on collection or delivery**: offered only if the maker accepts cash. There is no buyer claim; the maker confirms on handover, in the same step as "Mark sent or handed over" or on its own.
   - **Arranged**: if the maker has neither, the buyer is told the maker will message how to pay.

   Only the maker's "Confirm payment received" makes an order paid. The buyer then sees a printable receipt. Studio "Paid to you" counts confirmed payments only. Standing orders work the same way per occasion: the buyer may say a confirmed occasion is paid, and the maker ticks "Payment received".

   Data: each once-order has `pay: { method: 'link'|'cash'|'arrange', state: 'due'|'claimed'|'confirmed', ref, claimedAt, confirmedAt }`. Orders saved before this field read as `arrange`, confirmed if they were marked paid. Occasion cycles add `claimed`, `ref`, `claimedAt` and `paidAt` next to `paid`.
5. **Occasions.** Standing orders reserve a capped share of a maker's batch for:
   - Ramadan
   - Eid al-Fitr
   - Eid al-Adha
   - National Day

   Before each occasion the buyer confirms, changes or skips. It is never over-promised.
6. **Connect.** Every order has its own message thread. Buyers can ask before buying, follow a maker, or ask to be told when a product is back. The maker sees followers and can message them on WhatsApp. The app sends no messages on its own.
7. **Trust.** Order status runs new → accepted → paid → sent → received. Only received orders can be reviewed. A "Met at the stall" seal is given by the operator after an in-person check.
8. **Insights.** The maker studio counts, anonymously:
   - shop and product views, and unique visitors per day;
   - where visitors came from (stall QR, shared link or marketplace);
   - adds to bag, orders and conversion;
   - followers and repeat customers;
   - confirmed payments by month, top products and cities.
9. **Operate.** The operator console mints stall cards, verifies makers, and lists the weekly shipments and occasion boxes by city.
10. **Count.** `/count` shows public impact for the judges. Verified, self-joined and Test makers are kept apart.

## Privacy

- A buyer's number is shared only with the maker they order from or message, after a consent tick.
- Buyers can delete their details at any time.
- View counts use a daily hash of a random device id and keep no personal data.
- Pages are noindex.

## System

- **Colour:** sand paper #f6f3ee, surface white, ink #1d1b18, palm green #1f5a4b (primary), date brown #8b5a2b (accent).
- **Shop colour:** each maker may pick one of six earthy accents (`maker.accent`): `palm`, `date`, `henna`, `saffron`, `sea`, `oud`. Set as `data-accent` (style.css). It colours the shop's own buttons, cover rule, story rule and avatar, and the buy column on its products. Status badges keep their shared colours. Unknown or missing keys fall back to palm.
- **Type and language:** headings in an old-style serif (Iowan Old Style, Palatino, Georgia), Arabic headings in a Naskh (Noto Naskh Arabic, Al Nile, Times New Roman). Body in system UI type with an Arabic system stack. No web fonts are downloaded. English and Arabic throughout; Arabic is right-to-left; maker-typed names and units are wrapped in `<bdi>` so punctuation stays put.
- **Photos first:** real maker photos lead. Without a photo, a product shows a plain sand panel with the kind of goods in words and "Photo coming". No drawn product stand-ins; the kind line icon is kept only inside small thumbnails. No stock photos, no fake people or reviews.
- **A shop's face:** wide cover from `maker.cover`; if none, a soft blurred crop of the shop's first product photo with that photo framed on top; if none, a sand panel with the town name. Then "From {town}", the story as a pull-quote in the maker's words, and a "How this shop works" strip with one column per mode the shop really has (ready, made to order, seasonal, occasions).
- **Home:** the region (towns, goods), one real photo from a real shop, the year ahead (occasions and seasonal goods by month, from live data), the shops (real ones first, Test samples under their own label), then the shelf.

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
- **Place:** on a shop page the cover settles once (its picture scales from 1.04 to rest, 900ms), so the page arrives at a place before it shows goods. The frame never moves.
- **Reduced motion:** final states at once. No decorative loops.

## Build

- Node `http` server with no framework.
- Storage is two JSON documents (`db`, `stats`) with optimistic ETag writes and retry, plus photos. On Vercel they live in private Vercel Blob; locally in `data/`.
- `npm test` runs the full API journey.
- `node scripts/admin.js seed` adds three sample makers, all marked Test.
