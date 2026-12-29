import Link from "next/link";
import {
  DEFAULT_WHATSAPP_NUMBER,
  defaultSettings,
  navigation,
  normalizeWhatsAppNumber
} from "@/lib/data/site";
import type { SiteSettings } from "@/types";

const socialMeta: { key: keyof SiteSettings["socials"]; label: string; hosts: string[] }[] = [
  { key: "instagram", label: "Instagram", hosts: ["instagram.com"] },
  { key: "facebook", label: "Facebook", hosts: ["facebook.com", "fb.com"] },
  { key: "youtube", label: "YouTube", hosts: ["youtube.com", "youtu.be"] },
  { key: "tiktok", label: "TikTok", hosts: ["tiktok.com"] }
];

function safeHttps(value: string, hosts: string[]): string {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return "";
    if (!hosts.some((host) => url.hostname === host || url.hostname.endsWith("." + host))) return "";
    return url.href;
  } catch {
    return "";
  }
}

function digits(value: string): string {
  return value.replace(/\D/g, "");
}

function mapEmbed(settings: SiteSettings): string {
  const location = settings.mapsLocation.trim() || settings.address.trim();
  if (!location) return "";
  const direct = safeHttps(location, ["google.com", "maps.google.com"]);
  if (direct && /\/maps\/embed/.test(new URL(direct).pathname)) return direct;
  return "https://www.google.com/maps?q=" + encodeURIComponent(location) + "&output=embed";
}

function directionsUrl(settings: SiteSettings): string {
  const url = safeHttps(settings.mapsUrl, ["google.com", "maps.google.com", "maps.app.goo.gl"]);
  if (url) return url;
  const location = settings.mapsLocation.trim() || settings.address.trim();
  return location ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(location) : "";
}

function SocialIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="18" cy="6" r=".7" />
      </>
    ),
    facebook: <path d="M14 21v-8h3l.5-3H14V8c0-1 .4-1.6 1.7-1.6H18V3.5c-.7-.1-1.7-.2-2.8-.2-2.8 0-4.7 1.7-4.7 4.9V10H8v3h2.5v8" />,
    youtube: (
      <>
        <path d="M22 12s0-3.1-.4-4.5a2.8 2.8 0 0 0-2-2C17.9 5 12 5 12 5s-5.9 0-7.6.5a2.8 2.8 0 0 0-2 2C2 8.9 2 12 2 12s0 3.1.4 4.5a2.8 2.8 0 0 0 2 2C6.1 19 12 19 12 19s5.9 0 7.6-.5a2.8 2.8 0 0 0 2-2C22 15.1 22 12 22 12Z" />
        <path d="m10 9 5 3-5 3z" />
      </>
    ),
    tiktok: (
      <>
        <path d="M14 4v10.5a4 4 0 1 1-3.2-3.9" />
        <path d="M14 4c.5 2.5 2.2 4 5 4" />
      </>
    )
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export default function SiteFooter({ settings = defaultSettings }: { settings?: SiteSettings }) {
  const phone = digits(settings.phone);
  const whatsappText = settings.whatsapp.trim() || DEFAULT_WHATSAPP_NUMBER;
  const whatsapp = normalizeWhatsAppNumber(whatsappText);
  const email = settings.email.trim();
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const address = settings.address.trim();
  const socials = socialMeta
    .map((meta) => ({ ...meta, url: safeHttps(settings.socials[meta.key] || "", meta.hosts) }))
    .filter((meta) => meta.url);
  const embed = mapEmbed(settings);
  const directions = directionsUrl(settings);
  const hasContact = Boolean(phone || whatsapp || address || (email && emailValid));

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <Link href="/" aria-label="Morning Woods home">
            <img src="/logo.svg" alt="Morning Woods" />
          </Link>
          <p>Furniture for slow mornings, shared meals and quiet evenings at home.</p>
          {socials.length > 0 && (
            <div className="site-footer-socials">
              {socials.map((meta) => (
                <a
                  key={meta.key}
                  href={meta.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={"Morning Woods on " + meta.label}
                >
                  <SocialIcon name={meta.key} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="site-footer-links">
          <h2>Quick Links</h2>
          {navigation.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </div>

        <div className="site-footer-contact">
          <h2>Get in Touch</h2>
          {phone && <a href={"tel:+" + phone}>{settings.phone.trim()}</a>}
          {whatsapp && (
            <a href={"https://wa.me/" + whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp {whatsappText}
            </a>
          )}
          {email && emailValid && <a href={"mailto:" + email}>{email}</a>}
          {address && <span>{address}</span>}
          {!hasContact && <span>Contact details have not been configured yet.</span>}
        </div>

        <div className="site-footer-map">
          <h2>Our Showroom</h2>
          {embed ? (
            <iframe
              src={embed}
              title="Morning Woods showroom map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <p>Showroom location has not been configured yet.</p>
          )}
          {directions && (
            <a className="site-directions" href={directions} target="_blank" rel="noopener noreferrer">
              Get directions ↗
            </a>
          )}
        </div>
      </div>
      <div className="site-footer-bottom">
        © 2026 Morning Woods | Developed by{" "}
        <a href="https://www.nexveins.com/" target="_blank" rel="noopener noreferrer">
          NexVeins
        </a>
      </div>
    </footer>
  );
}
