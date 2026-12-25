import type { Metadata } from "next";
import { dataSource } from "@/lib/data/repository";
import { whatsappLink } from "@/lib/data/site";
import { pageMetadata } from "@/lib/seo";
import "@/styles/contact-faq.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Contact | Morning Woods",
  absolute: true,
  description:
    "Connect with Morning Woods to discover thoughtfully designed furniture and create a more beautiful home.",
  path: "/contact",
  keywords: [
    "contact Morning Woods",
    "Morning Woods showroom",
    "custom furniture",
    "furniture enquiry"
  ]
});

const faqs = [
  {
    question: "How can I enquire about a piece?",
    answer:
      "Reach us on WhatsApp, by phone, or by email with the product name or a photo. Our team will share current pricing, availability, and finish options."
  },
  {
    question: "Can I request custom sizes or finishes?",
    answer:
      "Yes. Share your preferred dimensions, fabric, and finish, and we will discuss what is possible for your piece before work begins."
  },
  {
    question: "Can I visit your showroom?",
    answer:
      "You are welcome to see our furniture in person. Use the map above for our location, or contact us to confirm visiting hours."
  },
  {
    question: "How long does delivery take?",
    answer:
      "Timelines depend on whether a piece is in stock or made to order. Send us your requirements and we will give you an estimated delivery window."
  },
  {
    question: "Do you offer guidance on caring for my furniture?",
    answer:
      "Yes. Tell us the piece and its material, and we will share practical care advice to help it look its best for years to come."
  }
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
      <section className="contact-faq" aria-labelledby="contact-faq-title">
        <div className="contact-faq-inner">
          <div className="contact-faq-head">
            <small>Frequently asked questions</small>
            <h2 id="contact-faq-title">
              Answers before <span>you reach out.</span>
            </h2>
            <p>
              A few quick answers about enquiries, custom options, showroom visits, and delivery.
            </p>
          </div>
          <div className="contact-faq-list">
            {faqs.map(({ question, answer }, index) => (
              <details key={question} name="contact-faq" open={index === 0}>
                <summary>
                  <span className="contact-faq-index">0{index + 1}</span>
                  <span className="contact-faq-question">{question}</span>
                  <svg
                    className="contact-faq-chevron"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <div className="contact-faq-answer">
                  <p>{answer}</p>
                </div>
              </details>
            ))}
          </div>
          <div className="contact-faq-foot">
            <a className="btn" href={waHref} target="_blank" rel="noopener noreferrer">
              Still have a question? Ask us on WhatsApp <span aria-hidden="true">↗</span>
            </a>
          </div>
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
