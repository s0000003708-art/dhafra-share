# Dhafra Share: submission notes

Date: 19 December 2026. Tatweer Hackathon Edition 2, Track 2 Community.

## What exists and how ours differs (max 350 words)

Home makers in Al Dhafra already sell through WhatsApp, Instagram and festival stalls. These tools work when the buyer already has the maker's number.

What exists today:

- **WhatsApp Business** gives one seller a catalog, a cart, labels, quick replies, Status and broadcasts. One seller per number.
- **Instagram** product tags outside the US link to the seller's own website. Checkout in the app is US only.
- **Noon, Amazon.ae, talabat and Nativ** serve licensed brands and restaurants across the UAE. They are not built for a family that makes 40 boxes before Eid.
- **Programmes** such as Ma'an's My Family Innovates train makers. Sharjah's Intaj Centre runs an online store for productive families. We found no online shelf for Al Dhafra makers.
- **Other Track 2 entries** (public READMEs, not tested): Baqi keeps a visitor's contact from a stall card. Liwa Runs shares the cost of a delivery trip. Neither completes the order.

How Dhafra Share differs:

1. **One shared shelf for the region.** Liwa, Ghayathi, Madinat Zayed and Al Mirfa makers are in one place, by town and product.
2. **From stall to customer for the whole year.** A printed QR on the stall table opens the maker's shop. Insights show visits from the stall.
3. **Honest availability.** Each product is ready now (real stock), made to order (lead days) or seasonal (set months).
4. **Capped occasion shares.** Families reserve part of a maker's batch for Ramadan, Eid and National Day, then confirm, change or skip. The maker knows the demand before they make the batch.
5. **It works with WhatsApp.** Every order and question can open in WhatsApp, already written. Makers get ready text for their Status and broadcasts.
6. **The app never holds money.** Buyers pay the maker by pay link or cash. Only the maker can confirm a payment.

Limits: the pilot is new. The stall QR idea also exists in Baqi, so we do not claim it as unique. Home-cooked food is listed only from licensed makers.

## Sustainability (max 250 words)

**Who runs it.** Makers run their own shops from a phone, in Arabic or English. The operator does four tasks: print stall cards, set up makers at festivals, verify makers in person, and remove bad listings. The builder does this during the pilot. The plan is to hand the operator role to a local partner, such as a festival souk team, a community centre or Ma'an, with one trained person in Al Dhafra.

**Costs.** It runs on free tiers today: Vercel hosting and Vercel Blob storage. There are no paid APIs. The app sends no messages for makers, so there are no WhatsApp API fees. It holds no money, so there are no payment fees or payment licence. The only regular cost is printing stall cards, about one A6 card per maker. A custom domain is optional.

**If the builder leaves.** Shops keep working. Makers keep every customer as a WhatsApp contact and every follower in their studio. The code is a plain Node server with no framework. It stores its data in two JSON documents. Any developer can run it in one command. A public repository and a short operator guide go with the submission.

**Growth without money.** There is one festival route each year: Liwa Village in December, the Al Dhafra Festival, and the Liwa Dates Festival in July. There are four occasions to reserve for each year. Each maker's WhatsApp Status card brings new buyers to the shared shelf.

## AI tools used

- **Claude Code (Anthropic)**: Claude Fable 5.2 as the main assistant and Claude Opus 5.5 as helper agents. Used for problem research, idea judging rounds, all application code, tests, the QA pass, the policy pages, and the drafts of these notes. Kareem chose the problem, the idea and the design direction, tested both sides of the app, and approved each release.
- **Gemini (Google) image generation**: the two product photos and the cover sketch of the test shop "Faid Family Dates". These are illustrations of test products, not photos of real goods.
- **No AI runs inside the product.** The app has no AI feature and calls no AI service.

Not AI: the photos on the home and About pages come from Unsplash under its free licence and are labelled "Photos for illustration" on the page. The Unsplash file data marks the dates photo as AI-composited by its author. Screen recordings are headless Chrome captures of the real app with test data.

## Testing and partnership, stated as they are

- **Testers:** Kareem as the maker and his brother as the buyer, on two phones. No Al Dhafra maker has used the app yet.
- **Partnership:** six emails were sent on 18 December from the university account to Liwa Village, Liwa Dates, the Abu Dhabi Businesswomen Council, ADCCI, HCT and Anantara Qasr Al Sarab (log in `partnership-outreach.md`). No reply is recorded at the time of writing. We claim no partnership.
- **Payments:** no real payment went through the app. The app never holds money.
