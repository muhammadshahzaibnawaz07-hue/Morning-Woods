import type { Metadata } from "next";
import Link from "next/link";
import AboutEffects from "./AboutEffects";
import SiteFooter from "@/components/layout/SiteFooter";
import WhatsAppBubble from "@/components/layout/WhatsAppBubble";
import { dataSource } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "About Us | Morning Woods – Timeless Furniture & Craftsmanship" },
  description:
    "Discover Morning Woods, our passion for thoughtful furniture design, skilled craftsmanship, lasting comfort, and creating beautiful spaces for modern homes."
};

const values = [
  {
    title: "Quality",
    text: "We attend to the details that matter, from material selection to the strength and finish of every piece."
  },
  {
    title: "Craftsmanship",
    text: "We value the skill, patience, and precision that turn raw materials into furniture with character."
  },
  {
    title: "Integrity",
    text: "We believe in honest communication, transparent relationships, and treating every customer with respect."
  },
  {
    title: "Customer Care",
    text: "We listen, understand individual needs, and make every furniture experience personal and rewarding."
  }
];

const faqs = [
  {
    question: "What kinds of furniture does Morning Woods offer?",
    answer: "Explore sofas, chairs, beds, tables, wardrobes, and dining furniture in our collection."
  },
  {
    question: "Can I enquire about custom sizes or finishes?",
    answer: "Yes. Contact our team with your preferred dimensions and finishes to discuss the options for your piece."
  },
  {
    question: "How can I check pricing and availability?",
    answer: "Open a product in the collection and contact us for current pricing and availability."
  },
  {
    question: "How do I care for my furniture?",
    answer: "Use a soft cloth for regular cleaning and follow the care guidance for your material. Contact us if you need advice for a specific piece."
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
              Crafted with Passion.
              <br />
              Made for Generations.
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

        <section className="about-stats" aria-label="Morning Woods in numbers">
          <div className="about-stat" aria-label="20 plus years of experience">
            <span className="about-stat-value" data-count="20" aria-hidden="true">
              20+
            </span>
            <span>Years of Experience</span>
          </div>
          <div className="about-stat" aria-label="1,200 plus homes furnished">
            <span className="about-stat-value" data-count="1200" aria-hidden="true">
              1,200+
            </span>
            <span>Homes Furnished</span>
          </div>
          <div className="about-stat" aria-label="180 plus furniture designs">
            <span className="about-stat-value" data-count="180" aria-hidden="true">
              180+
            </span>
            <span>Furniture Designs</span>
          </div>
        </section>

        <section className="about-promise about-section" aria-labelledby="promise-title">
          <div className="about-promise-heading">
            <p className="about-eyebrow">The Morning Woods promise</p>
            <h2 id="promise-title">Good furniture is built on good values.</h2>
            <p>
              Our values guide every decision we make, from the materials we select to the finishing
              touches that complete each piece.
            </p>
          </div>
          <div className="about-values">
            {values.map((value, index) => (
              <article className="about-value" key={value.title}>
                <span className="about-value-mark" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about-faq about-section" aria-labelledby="faq-title">
          <div className="about-faq-heading">
            <p className="about-eyebrow">Why choose Morning Woods</p>
            <h2 id="faq-title">Frequently Asked Questions</h2>
          </div>
          <div className="about-accordion">
            {faqs.map(({ question, answer }) => (
              <details name="about-faq" key={question}>
                <summary>
                  <span>{question}</span>
                  <i aria-hidden="true"></i>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="about-cta about-section" aria-labelledby="cta-title">
          <div>
            <p className="about-eyebrow">A home, made yours</p>
            <h2 id="cta-title">Let’s Create a Home You’ll Love</h2>
            <p>
              Discover thoughtfully designed furniture that brings comfort, elegance, and character to
              your everyday spaces.
            </p>
          </div>
          <div className="about-cta-actions">
            <Link className="about-button" href="/products">
              Explore Our Collection <span aria-hidden="true">↗</span>
            </Link>
            <Link className="about-text-link" href="/contact">
              Get in Touch <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
      <WhatsAppBubble number={settings.whatsapp} />
    </>
  );
}
