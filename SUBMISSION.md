# Devpost submission: Open Agentic Web Challenge

Deadline: 11 January 2027, 16:00 UTC (9:30 pm IST)

**Project name:** Thehro

**Tagline:** Stops a scam call while it is still happening, in English and Hindi.

**Website URL:** https://thehro-swart.vercel.app/
**Network URL:** https://thehro-swart.vercel.app/thehro
**Video URL:** https://youtu.be/54XVf1eqpnY

## Inspiration
In a "digital arrest" scam, a fake police officer keeps someone on a video call for hours, tells them not to talk to family, and makes them move their savings to a "safe" account. A status report to India's Supreme Court, as reported by The420, counted more than 21,900 complaints and over ₹647 crore lost between January and August 2026. Most advice is for before the call or after the payment. We wanted something for the minutes in between.

## What it does
- On the call: tap what the caller is saying. Thehro shows what is true and a sentence to say before hanging up.
- Got a message: paste it or give a screenshot. Thehro says whether to stop, names the type of scam, says what usually comes next, and quotes the words behind each warning.
- Got a QR code or UPI link: see who would really get the money.
- Already paid: paste the bank SMS and the case fills itself in. Get steps in order, starting with 1930, and four drafts in English or Hindi: police complaint, bank letter, what to say on the helpline, and a warning for family.
- Practise: three short drills to do with a parent or grandparent.
- Ask Thehro: describe it in your own words, and two agents do the work on the same page.

## How we built it
React, TypeScript and Tailwind CSS, with the challenge's reference browser runtime. A front agent talks to the visitor. A recovery guide owns the plan, case file and complaint. Both call the same functions as the page's buttons. The site has no database. Its only server code is one small function that passes assistant chats to Google Gemma 4 on Cloudflare Workers AI and keeps the key private. The message check never uses it. The message check combines hand-written rules with a small model we trained on public scam reports. It runs on the visitor's device in under a millisecond on our test machine. Screenshots are read on the device too, and the page works offline after the first visit.

## How it uses the open agentic web
- It publishes `agent-manifest.json` and a two-agent network that runs in the visitor's browser, on this site's free daily allowance or the visitor's own key.
- Any other agent site can call four read-only actions: check a message, explain a payment link, look up a caller's claim, and find the right helpline. A bank, a classifieds site or a telecom site could use them before a customer pays.
- A calling site never receives a visitor's case.

## Challenges
- Real bank messages say "never share your OTP", which looks like a scam message asking for an OTP. The rules separate the two, and tests cover both.
- Our first version used only rules and flagged 35% of the scams in our test set. The new one flags 92.9% of 7,507 scams and wrongly flags 1.1% of 14,852 genuine messages it was not trained on.
- That second number flatters it. On 787 bank, company and everyday Indian or Bangladeshi messages, many written by AI, about 1 in 10 is wrongly flagged. The README lists every limit.
- A chat model should not decide whether someone is being robbed. Code on the site gives the verdict and the assistant only explains it.

## What we learned
People under pressure need one next step, not a page of advice.

## What's next
More Indian languages, and review of the wording with a cybercrime cell and with older users.

Note: the video was recorded before our latest design update. The assistant now works without a key, up to a daily limit.

**Built with:** react, typescript, tailwindcss, vite, neuro-san, hocon, scikit-learn, tesseract.js, vercel, cloudflare-workers-ai, gemma

**AI use:** Built with Claude Code. The assistant runs on Google Gemma 4 through Cloudflare Workers AI.
