# Getting purchases, not just clicks

For a local service, the purchase happens after the tap: a call, a form, a
visit. So the ad's job is a *booked job with the right customer*.

## Check the offer and page first

Do this before any creative work. Open the pricing, plan, guarantee and pest
pages, plus the page the ad will link to, and answer:

- [ ] Is this exact species in the plan, extra, or left out?
- [ ] Do the guarantee and free return visits cover it?
- [ ] What's the contract length, and is it stated before booking?
- [ ] Is the inspection or quote free everywhere the ad will run?
- [ ] Does the page's form list this pest?
- [ ] Do recent reviews show a surprise about price or coverage?

If anything is unclear, promise only what is certain, usually the inspection,
and put the question at the top of the handover.

## What the evidence says

| Finding | Source | Trust it? |
|---|---|---|
| AI images that don't look like AI got the most clicks. On ads aimed at purchases, conversion rate didn't change significantly | [Columbia, Harvard and TUM working paper](https://www.columbia.edu/~on2110/Papers/AI_in_disguise.pdf), January 2025: over 16 billion impressions; the comparison uses 1,751 images | Best available for clicks. The authors say their sales test is limited. Display ads, not Facebook |
| Fully AI-made ads got up to 19% more clicks. Telling people an ad was AI cut clicks 31.5% | [NYU Stern summary](https://www.stern.nyu.edu/experience-stern/faculty-research/ai-advertising-paradox) | Good, but clicks only |
| Human-made ads beat AI remakes on predicted sales: 11 points above benchmark against 5 below | [Ipsos and Syracuse](https://news.syr.edu/2026/05/18/newhouse-research-finds-ai-ads-fall-short-on-sales-impact/): 20 ads, 3,000 people | Fair. Predicted, not real sales |
| Paid leads averaged $111 across pest control companies in 2025, up from $95 (monthly figures below are Google Ads only) | [Coalmarch report](https://coalmarch.com/public_files/coalmarch-2025-dev/2025-12/2026-Marketing-Benchmark-Report.pdf): one agency's clients, mostly search ads | Fair. Not Facebook |
| Facebook pest leads cost anywhere from $10 to $45 | Agency blogs that disagree with each other | Weak. Use our own numbers |

**We found no study linking AI-made ads to booked jobs for a local service.**
Our own test would be the first good answer, so set up tracking first.

## Order of importance

Tested details, including buttons and color: [clicks.md](clicks.md).

1. **Offer.** Clear, specific, low-risk: what they get, what it costs or that the
   inspection is free, how soon, what happens if the pest returns.
2. **Argument.** The reason to act today.
3. **First second.** Shows the pest problem or its cause, not the company.
4. **Proof.** Real reviews, real people, a guarantee with its terms.
5. **Polish.** Enough that nobody doubts the company. More rarely pays.

## Arguments to test for a home service

Pick 3 to 5 that differ in kind. One picture each.

| Argument | What it says | Picture |
|---|---|---|
| Hidden cause | How they get in is smaller than you think | The pencil gap |
| Cost of waiting | What happens if it's left alone (sourced) | The same spot, weeks apart |
| Done for you | You don't have to touch it | Gloved hand sealing a gap |
| No risk | They come back, so do we (with terms) | Return visit |
| Season | Why now | First cold night |
| Real proof | A neighbor's words, with permission | Real person, real house |
| Why sprays fail | The store fix misses the source | Shelf of cans, open gap |

**Read what else a source found.** If a study says store foggers failed but bait
worked, "only a professional can fix it" is false. Say the narrower true thing.

Write headlines in customers' own words. Read 20 or more public reviews that
mention the pest, note repeated phrases for the fear, the trigger and the
relief, and use the pattern, never a person's words or name. If there aren't
enough, say the buyer is an assumption. Primary text: the first
125 characters must stand alone. Then the `ad-creative` skill for variants.

## The whole path

| Step | What good looks like |
|---|---|
| Ad | One problem, one offer, one button |
| Landing page | Same picture, same words, same offer in the first screen. Call button and a short form. Loads in under 3 seconds inside the Facebook app |
| Form | Pest, ZIP code, name, then phone. Easy questions first, and ZIP early so people outside the area find out fast |
| Reply | Text at once, call within 5 minutes in open hours. A [2010 column on Oldroyd's lead research](https://www.cbsnews.com/news/online-sales-leads-how-long-are-they-hot/) says leads are nearly dead after about 30 minutes. We couldn't confirm the exact multiples quoted online |
| Booking | Offer two times. Confirm by text. Remind the day before |
| Record | Which ad, booked or not, sold or not, plan or one-time |

A lead form inside Facebook usually brings more and weaker leads than a page.
If you use one, pick the higher-intent type and add one real question. See
`cro` for pages and forms, `conversion-tracking` for setup.

## The numbers that decide

```
Most we can pay per sale  = first-year profit per customer x share we'll spend to win one
Most we can pay per lead  = most per sale x share of leads that book x share of bookings that sell
Actual cost per sale      = ad spend / sales from that ad
```

Example with made-up numbers: $300 profit, spend up to half = $150 per sale. If
40% of leads book and 60% of those buy, the most per lead is
150 x 0.4 x 0.6 = **$36**.

Judge in this order: cost per sale, cost per booked job, booked share of leads,
cost per lead. Clicks and watch time only explain *why*.

| Ad looks like | Likely problem |
|---|---|
| People don't stop | First frame |
| They stop, don't tap | Offer or argument |
| They tap, don't ask | Page doesn't match, is slow, or form is long |
| They ask, don't book | Reply speed, area or price surprise |
| They book, don't buy | Ad promised something the visit doesn't deliver |

## Testing without fooling ourselves

- Change the **argument** first. Test looks, colors and buttons only on a winner.
- Same offer, page, area, dates and budget for each ad in a test.
- To test realistic against drawn, keep the idea and words the same.
- **How many leads:** to be fairly sure (80% power, 95% confidence) one ad
  brings leads at 2x the rate, expect about 25 against 50. For 1.5x, about 80
  against 120. Under 10 each says nearly nothing.
- Meta wants [about 50 results a week per ad set](https://ads.expert/guides/meta-learning-phase)
  to settle (reported from Meta's help pages, which wouldn't load). Small budgets
  should use one ad set and optimize for leads, not sales.
- Leave ads alone for 7 days, and allow time for jobs to be sold before judging.
- Stop an ad early only if it has spent 3 times our most-per-lead with no leads.
  Naming a *winner* takes the lead counts above.
- The `ads` skill's `references/meta-decision-system.md` is written for business
  software companies: skip its dollar figures, its two-campaign split and its
  3-lead decisions until we spend enough to feed them. Skip its advice to use
  before-and-after images unless they're real photos of our own jobs.

## Season

Run each pest when people notice it, and make the ads a month before. For
search ads, the Coalmarch clients' cheapest leads came in August ($126) and the
dearest in December ($241). Mice are a fall and winter message; mosquitoes and
ants, spring and summer. Check the local pattern.
