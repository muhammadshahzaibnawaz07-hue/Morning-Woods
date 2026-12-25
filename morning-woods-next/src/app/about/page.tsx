import type { Metadata } from "next";
import Link from "next/link";
import AboutEffects from "./AboutEffects";
import SiteFooter from "@/components/layout/SiteFooter";
import WhatsAppBubble from "@/components/layout/WhatsAppBubble";
import { dataSource } from "@/lib/data/repository";
import { pageMetadata } from "@/lib/seo";
import "@/styles/about-sections.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "About Us | Morning Woods – Timeless Furniture & Craftsmanship",
  absolute: true,
  description:
    "Discover Morning Woods, our passion for thoughtful furniture design, skilled craftsmanship, lasting comfort, and creating beautiful spaces for modern homes.",
  path: "/about",
  keywords: [
    "about Morning Woods",
    "furniture craftsmanship",
    "timeless furniture",
    "custom furniture"
  ]
});

type IconName =
  | "target"
  | "compass"
  | "award"
  | "layers"
  | "message"
  | "shield"
  | "sliders"
  | "phone"
  | "grid"
  | "file"
  | "wrench"
  | "home";

function Icon({ name }: { name: IconName }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true
  };

  switch (name) {
    case "target":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      );
    case "compass":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      );
    case "award":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
    case "message":
      return (
        <svg {...common}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      );
    case "sliders":
      return (
        <svg {...common}>
          <path d="M20 7h-9" />
          <path d="M14 17H5" />
          <circle cx="17" cy="17" r="3" />
          <circle cx="7" cy="7" r="3" />
        </svg>
      );
    case "phone":
      return (
        <svg {...common}>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      );
    case "grid":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case "file":
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <polyline points="9 15 11 17 15 13" />
        </svg>
      );
    case "wrench":
      return (
        <svg {...common}>
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case "home":
      return (
        <svg {...common}>
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      );
  }
}

const purposeCards: Array<{ index: string; title: string; icon: IconName; text: string }> = [
  {
    index: "01",
    title: "Our mission",
    icon: "target",
    text: "To craft furniture that brings warmth, comfort, and lasting quality into everyday homes, through thoughtful design, honest materials, and care in every detail."
  },
  {
    index: "02",
    title: "Our vision",
    icon: "compass",
    text: "To be a trusted name in timeless home furniture, recognised for refined design, enduring craftsmanship, and pieces that feel at home for years to come."
  }
];

const standards: Array<{ title: string; icon: IconName; text: string }> = [
  {
    title: "Skilled craftsmanship",
    icon: "award",
    text: "Every piece is shaped by experienced hands, with attention to joinery, finishing, and the details you feel every day."
  },
  {
    title: "Thoughtful materials",
    icon: "layers",
    text: "We choose woods, fabrics, and finishes for how they look, feel, and hold up to everyday living."
  },
  {
    title: "Honest guidance",
    icon: "message",
    text: "Clear advice on sizes, materials, and options so you can choose confidently for your space."
  },
  {
    title: "Quality checked",
    icon: "shield",
    text: "Each piece is reviewed for comfort, stability, and finish before it leaves our workshop."
  },
  {
    title: "Personalised service",
    icon: "sliders",
    text: "From preferred dimensions to fabric and finish choices, we shape the piece around your home."
  },
  {
    title: "Lasting support",
    icon: "phone",
    text: "We remain available after delivery with care advice and help whenever you need it."
  }
];

const processSteps: Array<{ title: string; icon: IconName; text: string }> = [
  {
    title: "Explore the collection",
    icon: "grid",
    text: "Browse our sofas, chairs, beds, tables, wardrobes, and dining pieces online or in person."
  },
  {
    title: "Share your requirements",
    icon: "message",
    text: "Tell us about your space, preferred sizes, fabrics, and finishes."
  },
  {
    title: "Confirm the details",
    icon: "file",
    text: "We agree on the options, pricing, and timeline together before work begins."
  },
  {
    title: "Craft & quality check",
    icon: "wrench",
    text: "Your furniture is carefully made and inspected for comfort, finish, and durability."
  },
  {
    title: "Delivery & care",
    icon: "home",
    text: "We place each piece in your home and share guidance on caring for it for years to come."
  }
];

/** About page, matching the prototype pages/about.html standalone design. */
export default async function AboutPage() {
  const settings = await dataSource.getSettings();

  return (
    <>
      <AboutEffects />
      <header className="about-header">
        <Link href="/" aria-label="Morning Woods home">
          <img className="logo" src="/logo.svg" alt="Morning Woods" />
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link className="active" href="/about" aria-current="page">
            About Us
          </Link>
          <Link href="/categories">Categories</Link>
          <Link href="/products">Products</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <Link className="btn about-nav-cta" href="/products">
          Explore <span aria-hidden="true">↗</span>
        </Link>
        <details className="mobile about-mobile-nav">
          <summary aria-label="Open navigation menu">
            <span aria-hidden="true">☰</span>
          </summary>
          <Link href="/">Home</Link>
          <Link className="active" href="/about" aria-current="page">
            About Us
          </Link>
          <Link href="/categories">Categories</Link>
          <Link href="/products">Products</Link>
          <Link href="/contact">Contact</Link>
        </details>
      </header>

      <main>
        <section className="about-hero" aria-labelledby="about-hero-title">
          <img
            className="about-hero-image"
            src="/photos/0.jpg"
            alt="Sunlit living room with warm wood furniture and a welcoming sofa"
            fetchPriority="high"
          />
          <div className="about-hero-content">
            <p className="about-eyebrow">About Morning Woods</p>
            <h1 id="about-hero-title">
              Crafted With Passion
            </h1>
            <p className="about-hero-copy">
              At Morning Woods, we create furniture that brings warmth, character, and lasting comfort
              into the spaces you call home.
            </p>
            <a className="about-button about-button-light" href="#our-story">
              Discover Our Story <span aria-hidden="true">↓</span>
            </a>
          </div>
          <a className="about-scroll" href="#our-story">
            <span aria-hidden="true"></span>Scroll to discover
          </a>
        </section>

        <section className="about-story about-section" id="our-story" aria-labelledby="story-title">
          <div className="about-story-copy">
            <p className="about-eyebrow">Our story</p>
            <h2 id="story-title">Where Craftsmanship Meets Timeless Design</h2>
            <p>
              Morning Woods creates thoughtfully crafted furniture for everyday living. We bring
              together enduring design, carefully selected materials, and skilled workmanship to
              make pieces that feel at home for years.
            </p>
          </div>
          <div className="about-story-photos">
            <img
              className="about-story-main"
              src="/photos/11.jpg"
              alt="Refined living room with warm wood finishes and contemporary furniture"
              loading="lazy"
            />
          </div>
        </section>

        <section className="about-purpose about-section" aria-labelledby="purpose-title">
          <div className="about-container">
            <div className="about-purpose-head">
              <p className="about-eyebrow">What guides us</p>
              <h2 id="purpose-title">
                Our mission <span>&amp; vision.</span>
              </h2>
            </div>
            <div className="about-purpose-grid">
              {purposeCards.map((card) => (
                <div className="about-purpose-card" key={card.title}>
                  <div className="about-purpose-top">
                    <span className="about-purpose-icon">
                      <Icon name={card.icon} />
                    </span>
                    <span className="about-purpose-index">{card.index}</span>
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="about-standards about-section" aria-labelledby="standards-title">
          <div className="about-container">
            <div className="about-standards-head">
              <div>
                <p className="about-eyebrow">Our service standards</p>
                <h2 id="standards-title">
                  Why customers choose us. <span>Standards for every piece.</span>
                </h2>
              </div>
              <p>
                From the first conversation to final delivery, these are the standards we hold
                ourselves to for every piece of furniture.
              </p>
            </div>
            <div className="about-standards-grid">
              {standards.map((standard) => (
                <div className="about-standard" key={standard.title}>
                  <span className="about-standard-icon">
                    <Icon name={standard.icon} />
                  </span>
                  <h3>{standard.title}</h3>
                  <p>{standard.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="about-workflow about-section" aria-labelledby="workflow-title">
          <div className="about-container">
            <div className="about-workflow-head">
              <div>
                <p className="about-eyebrow">Our process</p>
                <h2 id="workflow-title">
                  How we work. <span>A simple, considered process.</span>
                </h2>
              </div>
              <p>
                From choosing a piece to settling it into your home, we keep every step clear and
                personal.
              </p>
            </div>
            <div className="about-steps">
              {processSteps.map((step, index) => (
                <div className="about-step" key={step.title}>
                  <span className="about-step-node">
                    <Icon name={step.icon} />
                  </span>
                  <div className="about-step-copy">
                    <span className="about-step-index">Step 0{index + 1}</span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
      <WhatsAppBubble number={settings.whatsapp} />
    </>
  );
}
