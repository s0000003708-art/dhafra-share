# Dhafra Share: design brief (14 December 2026)

## Truth brief

- **Job:** turn a festival visit into a standing order. A visitor reserves a share of a named Al Dhafra maker's batch for the occasions they already buy for (Ramadan, the two Eids, National Day). The maker sees committed, paid orders before she makes anything.
- **Audiences:** the visitor (an Emirati family from Abu Dhabi or Dubai, on a phone at a stall); the maker (a home maker or farm owner in Liwa or Madinat Zayed, often more at ease in Arabic); the local operator who packs each shipment; the Tatweer panel reading the public count.
- **Primary action:** visitor: "Reserve my share". Maker: "Open my list".
- **Content truth:** only what makers enter. No invented makers, photos, reviews, prices or counts. Demo makers are clearly marked "Test".
- **Fees:** delivery share and handling are pilot estimates (AED 12 pickup, AED 30 door, AED 8 handling), shown as estimates until a courier quote exists.
- **Money:** the app never takes or holds money. The customer pays the maker through the maker's own payment link.
- **Prohibited:** no Apple branding, logos, product shots or copy; no stock photos of unrelated people; no fake urgency; no dashboards crowded with numbers (one stage per page).

## Goal

A store that feels as calm and obvious as browsing a well-designed product store: one big question per screen, large tappable choices, a running total that is always visible, and nothing to read twice. Original identity rooted in Al Dhafra: warm sand paper, deep palm green, date brown.

## Inspiration (principles only, nothing copied)

Product-store configurators: one decision per step, big selectable tiles with a clear selected state, a quiet step label, a sticky summary bar with the price, generous whitespace, large tight headlines, pill buttons. No motion beyond a short fade between steps (off under reduced motion).

## System

- Type: system UI stack for Latin; system Arabic stack (SF Arabic, Geeza Pro, Noto Naskh Arabic) for Arabic. Headline 40 to 56px, weight 650, tight tracking. Body 17px.
- Colour: paper #fbf8f2, surface #ffffff, sand #f2ece1, ink #1c1915, muted #6e665b, line #e7e0d4, palm #1f5a4b (primary), date #8b5a2b (accent).
- Shape: 20px tiles, pill buttons, 1px hairlines, selected tile = 2px palm ring.
- Illustration: one simple original line icon per goods type (dates, sweets, bukhoor, spices, craft, other) on a soft sand tile. No photos until makers supply their own.
- Language: English and Arabic toggle on every page; Arabic sets right-to-left. Arabic needs a native check before the finals.

## Pages (one stage each)

1. `/` the story for judges: three sides, how it works, links to the live demo.
2. `/s?k=` maker store, customer flow: items, occasions, pickup, details, done.
3. `/o?t=` the customer's own order: next occasion, confirm / change / skip, pay the maker.
4. `/join?claim=` maker setup: about you, your goods, how you are paid, done (her card).
5. `/maker?e=` maker's list: next occasion big number, item limits, orders, mark paid.
6. `/card?k=` printable stall card with QR.
7. `/pack?key=` operator packing list per occasion and pickup point.
8. `/count` public count: makers, standing orders, dirhams confirmed and paid.
