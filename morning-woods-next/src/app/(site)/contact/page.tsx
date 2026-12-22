import type { Metadata } from "next";
import { dataSource } from "@/lib/data/repository";
import { whatsappLink } from "@/lib/data/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Contact | Morning Woods" },
  description:
    "Connect with Morning Woods to discover thoughtfully designed furniture and create a more beautiful home."
};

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

/** Contact page, matching the prototype pages/contact.html design. */
export default async function ContactPage() {
  const settings = await dataSource.getSettings();
  const phone = settings.phone.replace(/\D/g, "");
  const email = settings.email.trim();
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const address = settings.address.trim();
  const waHref = whatsappLink(
    "Hello Morning Woods, I would like to know more about your furniture.",
    settings.whatsapp
  );

  const socials = [
    {
      key: "instagram",
      label: "Instagram",
      href:
        safeHttps(settings.socials.instagram, ["instagram.com"]) ||
        "https://www.instagram.com/morningwoods"
    },
    {
      key: "facebook",
      label: "Facebook",
      href:
        safeHttps(settings.socials.facebook, ["facebook.com", "fb.com"]) ||
        "https://www.facebook.com/morningwoods"
    },
    {
      key: "tiktok",
      label: "TikTok",
      href:
        safeHttps(settings.socials.tiktok, ["tiktok.com"]) ||
        "https://www.tiktok.com/@morningwoods"
    },
    {
      key: "youtube",
      label: "YouTube",
      href: safeHttps(settings.socials.youtube, ["youtube.com", "youtu.be"])
    }
  ].filter((social) => social.href);

  const location = settings.mapsLocation.trim() || address;
  const mapEmbed = location
    ? "https://www.google.com/maps?q=" + encodeURIComponent(location) + "&output=embed"
    : "";

  return (
    <>
      <section className="split contact-page">
        <img src="/photos/0.jpg" alt="Sunlit Morning Woods living room" />
        <div>
          <small>Contact Morning Woods</small>
          <h1>Get in touch</h1>
          <p>Ask about a piece, discuss finishes or plan a showroom visit.</p>
          <div className="contact-methods">
            <a className="btn" href={waHref} target="_blank" rel="noopener noreferrer">
              WhatsApp ↗
            </a>
            {phone && (
              <a className="btn" href={"tel:+" + phone}>
                Call <span>{settings.phone.trim()}</span>
              </a>
            )}
            {email && emailValid && <a href={"mailto:" + email}>{email}</a>}
            {address && <p>{address}</p>}
          </div>
          {socials.length > 0 && (
            <div className="contact-social">
              {socials.map((social) => (
                <a key={social.key} href={social.href} target="_blank" rel="noopener noreferrer">
                  {social.label} ↗
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
      {mapEmbed ? (
        <section>
          <iframe title="Showroom location" src={mapEmbed} loading="lazy" />
        </section>
      ) : (
        <section hidden>
          <iframe title="Showroom location" loading="lazy" />
        </section>
      )}
    </>
  );
}
