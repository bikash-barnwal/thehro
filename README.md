# Thehro (ठहरो, "wait")

Thehro helps people in India stop a scam call **while it is happening**, check a message, and act fast after paying. It is free, works in English and Hindi, and runs in the browser.

Live site: https://thehro-swart.vercel.app/

Guide with video and screenshots: https://thehro-swart.vercel.app/guide.html

It is an open agentic website for the [Open Agentic Web Challenge](https://github.com/cognizant-ai-labs/agentic-web).

## What it does

- **On the phone now:** tap what the caller is saying, then see what is true and a sentence to say back.
- **I got a message:** paste it, or give a screenshot. The page says Stop, Be careful or No signs found, names one of 12 scam types, says what usually comes next, and quotes the words behind each warning.
- **QR and UPI links:** shows who would get the money. "Scan this to receive money" is a common trick.
- **I already paid:** paste the bank SMS and the amount, time, transaction ID, UPI ID and numbers are filled in. Then get ordered steps and four drafts: police complaint, bank letter, what to say on 1930, and a warning for family.
- **Practise with family:** three short drills.
- **For older people:** read-aloud, large buttons, English and Hindi.
- **As an app:** it installs, works offline after the first visit, and on Android can receive a message shared from another app.
- **Ask Thehro:** two agents do the same things from a conversation, free up to a daily limit, or on the visitor's own AI key.

Everything works without a key. The free assistant uses Google Gemma 4 on Cloudflare Workers AI.

## How the agents work

| Agent | Job |
| --- | --- |
| `thehro_assistant` | Talks to the visitor, checks messages, answers a caller's claims |
| `recovery_guide` | Makes the steps, keeps the case file, reads a bank SMS, writes the four drafts, clears the case |

- Code on this site decides every verdict. The visitor's AI model only reports it.
- When the assistant reads the case, phone numbers, account numbers and UPI IDs are masked. It never gets the visitor's name or address. Text typed in the chat goes to the visitor's AI provider as written.
- Clearing a case needs a click in a dialog, and is refused if the case changed.
- Other agent sites can call `check_message`, `explain_payment_link`, `get_caller_claims` and `get_help_contacts`. They never get a visitor's case.

### The free assistant's key

- `api/chat/completions.js` runs on the server and adds the key. The key is never in the page, the repo or a log.
- Set `CLOUDFLARE_API_TOKEN` (as Sensitive) and `CLOUDFLARE_ACCOUNT_ID` in Vercel (Settings, Environment Variables). Without them the chat asks the visitor to add their own key.
- Only one model is allowed. Each visitor gets about 30 requests a day, and Cloudflare stops the whole site at 10,000 free Neurons a day. Keep the Cloudflare account on its free plan, or extra use costs money. One answer can use several requests.
- A visitor's own key goes straight from their browser to their provider, never through this site.
- On another domain, change `llm_router.base_url` in `public/agent-manifest.json`.

## How well the message check works

Measured on 22,359 labelled messages kept out of training (another 646 are Indian adverts, below). "Flagged" means Stop or Be careful.

| Messages | Count | First version | Now |
| --- | --- | --- | --- |
| Scams, all | 7,507 | 35.3% flagged | **92.9% flagged** (83.1% Stop) |
| Scams reported from Indian networks or in Hindi | 1,629 | 58.5% | 96.6% |
| Genuine, all | 14,852 | 0.2% wrongly flagged | **1.1% wrongly flagged** (0.3% Stop) |
| Genuine bank, company and other Indian or Bangladeshi messages, without ours | 787 | not recorded | 10.4% wrongly flagged |

First-version figures come from an earlier build of the same test set, about 140 genuine messages smaller.

What these numbers do not show:

- About 80% of the genuine messages are old personal chats, which are easy. The 10.4% line is the harder and fairer test. Many of those 787 messages were written by AI or are of unknown origin.
- The test set was scored twice. After the first run (95.5% of scams flagged, 1.3% false alarms) receipts were being flagged too often, so that was fixed and the set was scored again.
- 366 of the test messages are our own sentences. Of the messages that people really received, 92.9% of 6,930 scams and 0.5% of 13,749 genuine ones were flagged.
- Adverts are not scams, but 72.6% of 646 Indian adverts are flagged.
- Nobody has measured it on live messages.

How it works: hand-written rules plus a small logistic regression over words and letter groups (65,536 one-byte weights). One check takes about 0.04 ms on a server CPU and needs no network. Near-copies of one message are kept on the same side of the split, and three outside sources are used only for testing.

To repeat it, put the datasets listed in `NOTICE` in one folder, then run `ml/retrain.sh <datasets> <output> <python>` and `ml/run.sh <output> test`. The datasets are not copied here.

## Run it

```shell
npm install
npm test
npm run build
npx vite preview --port 8080                    # serves the built site; leave it running
npx playwright install chromium                 # once, for the browser test
node tests/browser.mjs http://127.0.0.1:8080/   # in a second terminal
```

Serve `dist/` with the challenge repo's server, which sends the CORS headers:

```shell
node skills/agentify-website/scripts/serve_site.mjs <path to dist> --port 8080
```

After changing `public/thehro.hocon` or `public/agent-manifest.json`, run the challenge repo's `scripts/build_network.mjs` before `npm run build`.

The guide page is `guide.html`. Its video, subtitles and screenshots are in `public/guide/`; replace a file with one of the same name to change it.

`_headers` (Netlify, Cloudflare Pages) and `vercel.json` (Vercel) set the hosting headers.

## Limits

- The check misses about 1 scam in 14. "No signs found" does not mean a message is safe.
- Thehro is not a government, police or bank service. It cannot freeze or return money, and it does not file the complaint.
- Autofill and picture reading make mistakes. The page asks the visitor to check every line.
- Reading a picture downloads about 7 MB the first time.

Apache-2.0. See `NOTICE` for the code that comes from the challenge repo.
