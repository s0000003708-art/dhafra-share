# Dhafra Share

A year-round marketplace for home makers in Al Dhafra, UAE. Built for the Tatweer Hackathon, Edition 2, Track 2 (Community): "From visitors to opportunity".

A visitor who meets a maker at a festival stall in Liwa scans the shop's QR card and becomes a customer for the rest of the year.

Live pilot: https://dhafra-share.vercel.app (makers marked "Test" are samples)

## What it does

- **Catalog that stays open all year.** Each product is ready now (real stock), made to order (lead time) or seasonal (set months).
- **Orders.** The bag splits into one order per maker. Delivery is collect in Al Dhafra, city pickup or door. Each order is tracked through new, accepted, paid, sent and received.
- **Standing orders.** Buyers reserve a capped share of a maker's batch for Ramadan, Eid al-Fitr, Eid al-Adha and National Day. Before each occasion they confirm, change or skip.
- **Connection.** There are messages on every order, questions before buying, follows and "tell me when it's back" requests. Reviews come only after an order is received.
- **Maker studio.** It shows anonymous insights: views, unique visitors, QR versus link versus marketplace visits, conversion, followers, repeat customers, revenue by month, top products and cities.
- **Operator tools.** Printable stall cards, in-person verification, weekly shipping lists and occasion boxes by city.
- **Public count.** `/count` keeps verified, self-joined and Test makers apart.

## Money and privacy

- Buyers pay each maker directly, by the maker's own pay link or in cash. The app never holds money.
- A buyer's number is shared only with the maker they order from or message, after they agree to it.
- Buyers can delete their details at any time.
- View counts keep no personal data.

## Run it

```bash
npm install
npm run seed      # three sample makers, all marked Test
npm start         # http://localhost:8972
npm test          # full API journey
```

Plain Node `http` server, no framework. Data is two JSON documents (local `data/`, or private Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set) with optimistic writes. English and Arabic (right to left) throughout. See `DESIGN.md` for the full brief and motion contract.

## Submission documents

- [Demo video (2 min 47 s, MP4)](docs/demo-video.mp4): screen recording of the real app with test data
- [Pitch deck (8 slides, PDF)](docs/pitch-deck.pdf)
- [Submission notes](docs/submission-notes.md): what exists and how ours differs, sustainability, **AI tools used**, testing
- [Partnership outreach log](docs/partnership-outreach.md): who was contacted and the reply status
