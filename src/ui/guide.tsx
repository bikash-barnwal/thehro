import { ArrowRight, Bot, FileText, ImageUp, IndianRupee, MessageSquareText, PhoneCall, type LucideIcon } from "lucide-react";
import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import type { Text } from "../core";
import { Header, readAddressLang, withLang } from "./Header";
import { Boundary, buttonLook } from "./kit";
import { S } from "./strings";
import "./styles.css";
import { useDesk, useText } from "./use-desk";

/** The pictures are public/guide/<en|hi>/<shot>.webp, 780 by 1280. Replace a file to change a picture. */
const STEPS: readonly { readonly shot: string; readonly icon: LucideIcon; readonly title: Text; readonly text: Text }[] = [
  { shot: "1-call", icon: PhoneCall, title: { en: "They are on the phone now", hi: "वे अभी फ़ोन पर हैं" },
    text: { en: "Tap what the caller is saying. You see what is true, and one sentence to say before you hang up.", hi: "कॉल करने वाला जो कह रहा है, उसे चुनें। सच क्या है और फ़ोन काटने से पहले क्या कहना है, यह दिखेगा।" } },
  { shot: "2-message", icon: MessageSquareText, title: { en: "Check a message", hi: "संदेश जाँचें" },
    text: { en: "Paste a message. The check runs on your device, names the scam and shows the words that gave it away.", hi: "संदेश डालें। जाँच आपके डिवाइस पर होती है। ठगी का नाम और वे शब्द दिखते हैं जिनसे पता चला।" } },
  { shot: "3-qr", icon: ImageUp, title: { en: "Check a QR code", hi: "QR कोड जाँचें" },
    text: { en: "Told to scan a QR to receive money? Choose its picture. Thehro shows who would really get the money.", hi: "पैसे पाने के लिए QR स्कैन करने को कहा? उसकी तस्वीर चुनें। पैसे असल में किसे जाएँगे, यह दिखेगा।" } },
  { shot: "4-paid", icon: IndianRupee, title: { en: "Already paid? Paste the bank SMS", hi: "पैसे दे दिए? बैंक का SMS डालें" },
    text: { en: "Call 1930 first. Then paste the SMS. The amount, date and transaction ID fill in, and your steps appear in order.", hi: "पहले 1930 पर कॉल करें। फिर SMS डालें। रकम, तारीख और ट्रांज़ैक्शन ID भर जाते हैं और आपके कदम क्रम से दिखते हैं।" } },
  { shot: "5-letters", icon: FileText, title: { en: "Get your letters", hi: "अपने पत्र पाएँ" },
    text: { en: "Add your name and press Write my letters. You get a police complaint, a bank letter, words for 1930 and a warning for family.", hi: "अपना नाम भरें और “मेरे पत्र लिखें” दबाएँ। पुलिस शिकायत, बैंक का पत्र, 1930 पर कहने की बातें और परिवार के लिए चेतावनी मिलेगी।" } },
  { shot: "6-assistant", icon: Bot, title: { en: "Ask Thehro", hi: "ठहरो से पूछें" },
    text: { en: "Optional. Two agents do the same work from a chat, free up to a daily limit or with your own AI key. Your saved numbers are masked first.", hi: "ज़रूरी नहीं। दो एजेंट चैट से यही काम करते हैं, रोज़ की सीमा तक मुफ़्त, या आपकी अपनी AI key से। आपके सहेजे नंबर पहले छिपा दिए जाते हैं।" } },
];

function Guide() {
  const t = useText();
  const { lang } = useDesk();
  useEffect(() => { document.documentElement.lang = lang; document.title = t(S.guideTitle); }, [lang, t]);
  const open = <a href={withLang("./", lang)} className={`${buttonLook(false)} mt-3`}>{t(S.openApp)}<ArrowRight className="size-5 shrink-0" /></a>;
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 pb-8 md:px-6">
        <div className="grid items-center gap-4 py-4 md:py-6 lg:grid-cols-[2fr_3fr] lg:gap-8">
          <div>
            <h1 className="text-3xl leading-tight font-bold text-balance md:text-5xl">{t(S.guideTitle)}</h1>
            <p className="mt-2 text-lg text-muted">{t(S.guideIntro)}</p>
            {open}
          </div>
          <figure>
            {/* The key reloads the video when the language changes, so the right subtitles are on. */}
            <video key={lang} controls playsInline preload="none" poster="guide/poster.webp" width={1280} height={720} aria-label={t(S.guideVideo)} className="aspect-video h-auto w-full rounded-lg border border-line-strong bg-ink">
              <source src="guide/thehro-guide.mp4" type="video/mp4" />
              <track kind="captions" srcLang="en" label="English" src="guide/en.vtt" />
              <track kind="subtitles" srcLang="hi" label="हिन्दी" src="guide/hi.vtt" default={lang === "hi"} />
            </video>
            <figcaption className="mt-1 text-sm text-muted">{t(S.guideVideo)}</figcaption>
          </figure>
        </div>
        <h2 className="mt-4 text-2xl font-bold">{t(S.guideSteps)}</h2>
        <ol className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.shot} className="flex flex-col rounded-xl bg-sand p-4">
              <h3 className="flex items-center gap-2 text-lg leading-snug font-bold"><step.icon className="size-6 shrink-0" />{index + 1}. {t(step.title)}</h3>
              <p className="mt-1 mb-3">{t(step.text)}</p>
              <img src={`guide/${lang}/${step.shot}.webp`} alt={`${t(S.guideShot)}: ${t(step.title)}`} width={780} height={1280} loading="lazy" className="mt-auto h-auto w-full rounded-lg border border-line-strong" />
            </li>
          ))}
        </ol>
        <div className="mt-3">{open}</div>
      </main>
    </>
  );
}

readAddressLang();
const root = document.getElementById("root");
if (!root) throw new Error("The page has no #root element.");
createRoot(root).render(<StrictMode><Boundary><Guide /></Boundary></StrictMode>);
