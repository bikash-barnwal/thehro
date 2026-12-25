import { ExternalLink, Phone } from "lucide-react";
import { LINK, linkLabel } from "./kit";

/** A phone number or an official website. */
export function ContactLink({ href, label }: { href: string; label: string }) {
  const Icon = href.startsWith("tel:") ? Phone : ExternalLink;
  return <a href={href} className={`${LINK} text-lg text-stop`}><Icon className="size-5 shrink-0" />{linkLabel(label)}</a>;
}
