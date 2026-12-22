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

const processSteps = [
  {
    image: "/photos/4.jpg",
    alt: "A thoughtfully designed table in a warm interior",
    title: "Design and Inspiration",
    text: "Understanding the space, purpose, style, and personality behind each design."
  },
  {
    image: "/photos/5.jpg",
    alt: "Natural wood grain selected for a furniture finish",
    title: "Material Selection",
    text: "Choosing materials that complement the design and support comfort and function."
  },
  {
    image: "/photos/9.jpg",
    alt: "Warm leather sofa with carefully finished details",
    title: "Skilled Crafting",
    text: "Bringing each design to life through careful construction and attention to detail."
  },
  {
    image: "/photos/10.jpg",
    alt: "Serene bedroom with soft neutral bedding and natural daylight",
    title: "Finishing and Inspection",
    text: "Refining surfaces, checking the details, and preparing each piece for its place at home."
  }
];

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

const differences = [
  {
    title: "Thoughtfully Selected Materials",
    text: "We consider texture, durability, comfort, and appearance to create furniture suited to everyday life."
  },
  {
    title: "Skilled Craftsmanship",
    text: "Careful workmanship and attention to detail bring character, precision, and individuality to every design."
  },
  {
    title: "Timeless Design",
    text: "We balance contemporary aesthetics with enduring forms that complement evolving interiors."
  },
  {
    title: "Personalized Furniture",
    text: "Every space is different. We consider preferences, dimensions, finishes, and the way you live."
  },
  {
    title: "Comfort and Functionality",
    text: "Furniture should feel as good as it looks, with comfort and practicality built into its design."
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
          <div className="about-story-photos">
            <img
              className="about-story-main"
              src="/photos/5.jpg"
              alt="Natural wood grain and carefully finished furniture detail"
              loading="lazy"
            />
            <img
              className="about-story-detail"
              src="/photos/4.jpg"
              alt="A sculptural wooden dining table in a calm interior"
              loading="lazy"
            />
            <span className="about-photo-caption">Made with care, down to the last detail</span>
          </div>
          <div className="about-story-copy">
            <p className="about-eyebrow">Our story</p>
            <h2 id="story-title">Where Craftsmanship Meets Timeless Design</h2>
            <p>
              Every home has a story, and the furniture within it becomes part of that story. At Morning
              Woods, our journey began with a simple passion for creating beautiful, thoughtfully crafted
              furniture that makes everyday living more meaningful.
            </p>
            <p>
              We believe great furniture begins with an understanding of how people live. From the warmth
              of natural wood to the comfort of carefully selected upholstery, every detail helps a piece
              feel right at home.
            </p>
            <p>
              By bringing traditional woodworking techniques together with contemporary design, we create
              furniture made to feel beautiful, functional, and relevant for years to come.
            </p>
            <blockquote>“Beautiful spaces begin with thoughtful craftsmanship.”</blockquote>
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

        <section className="about-mission about-section" aria-labelledby="mission-title">
          <div className="about-mission-copy">
            <p className="about-eyebrow">What guides us</p>
            <h2 id="mission-title">A thoughtful approach to living well.</h2>
            <article className="about-belief">
              <span className="about-index">01</span>
              <div>
                <h3>Our Mission</h3>
                <h4>Creating Comfort That Lasts</h4>
                <p>
                  Our mission is to enrich everyday living with thoughtful design, dependable quality, and
                  skilled craftsmanship. We bring beauty, function, and comfort together to help people
                  make spaces that feel like their own.
                </p>
              </div>
            </article>
            <article className="about-belief">
              <span className="about-index">02</span>
              <div>
                <h3>Our Vision</h3>
                <h4>Shaping the Homes of Tomorrow</h4>
                <p>
                  We aspire to be a trusted name in contemporary furniture, known for timeless design,
                  considered craftsmanship, and a genuine commitment to our customers.
                </p>
              </div>
            </article>
          </div>
          <figure className="about-mission-image">
            <img
              src="/photos/3.jpg"
              alt="A restful bedroom with a wooden bed and soft neutral linens"
              loading="lazy"
            />
            <figcaption>Comfort, considered from every angle.</figcaption>
          </figure>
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

        <section className="about-why about-section" aria-labelledby="why-title">
          <div className="about-why-image">
            <img src="/photos/6.jpg" alt="" aria-hidden="true" loading="lazy" />
            <img src="/photos/3.jpg" alt="" aria-hidden="true" loading="lazy" />
            <img src="/photos/5.jpg" alt="" aria-hidden="true" loading="lazy" />
            <img src="/photos/7.jpg" alt="" aria-hidden="true" loading="lazy" />
            <img src="/photos/9.jpg" alt="" aria-hidden="true" loading="lazy" />
            <span className="about-image-note">Thoughtful by nature</span>
          </div>
          <div className="about-why-copy">
            <p className="about-eyebrow">Why choose Morning Woods</p>
            <h2 id="why-title">The Difference Is in the Details</h2>
            <p className="about-why-intro">
              The right piece is more than how it looks. It is how naturally it belongs in your home.
            </p>
            <div className="about-accordion">
              {differences.map((item, index) => (
                <details name="about-difference" open={index === 0} key={item.title}>
                  <summary>
                    <span>
                      <b>0{index + 1}</b> {item.title}
                    </span>
                    <i aria-hidden="true"></i>
                  </summary>
                  <p>{item.text}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="about-expertise about-section" aria-labelledby="expertise-title">
          <div className="about-expertise-heading">
            <div>
              <p className="about-eyebrow">What we do</p>
              <h2 id="expertise-title">Designed Around the Way You Live</h2>
            </div>
            <p>
              From individual statement pieces to coordinated interiors, explore furniture made to bring
              comfort and character to the everyday.
            </p>
          </div>
          <div className="about-gallery">
            <Link className="about-gallery-item about-gallery-living" href="/categories">
              <img
                src="/photos/11.jpg"
                alt="Living room furniture in a light-filled home"
                loading="lazy"
              />
              <span>
                <small>01 / Living</small>
                <strong>Living Room Furniture</strong>
                <i aria-hidden="true">↗</i>
              </span>
            </Link>
            <Link className="about-gallery-item about-gallery-bedroom" href="/categories">
              <img
                src="/photos/3.jpg"
                alt="A calm bedroom furnished with warm natural materials"
                loading="lazy"
              />
              <span>
                <small>02 / Rest</small>
                <strong>Bedroom Furniture</strong>
                <i aria-hidden="true">↗</i>
              </span>
            </Link>
            <Link className="about-gallery-item about-gallery-dining" href="/categories">
              <img
                src="/photos/12.jpg"
                alt="Dining room with a wooden table and upholstered chairs"
                loading="lazy"
              />
              <span>
                <small>03 / Gather</small>
                <strong>Dining Furniture</strong>
                <i aria-hidden="true">↗</i>
              </span>
            </Link>
            <Link className="about-gallery-item about-gallery-custom" href="/products">
              <img
                src="/photos/7.jpg"
                alt="A distinctive accent chair in a contemporary interior"
                loading="lazy"
              />
              <span>
                <small>04 / Personal</small>
                <strong>Custom Furniture</strong>
                <i aria-hidden="true">↗</i>
              </span>
            </Link>
            <Link className="about-gallery-item about-gallery-woodwork" href="/categories">
              <img
                src="/photos/5.jpg"
                alt="Close detail of natural wood grain and finish"
                loading="lazy"
              />
              <span>
                <small>05 / Detail</small>
                <strong>Interior Woodwork</strong>
                <i aria-hidden="true">↗</i>
              </span>
            </Link>
          </div>
        </section>

        <section className="about-process about-section" aria-labelledby="process-title">
          <div className="about-process-heading">
            <p className="about-eyebrow">Considered at every step</p>
            <h2 id="process-title">From Raw Wood to Refined Living</h2>
            <p>
              Every beautiful piece begins with an idea and takes shape through thoughtful decisions,
              skilled hands, and careful finishing.
            </p>
          </div>
          <div className="about-process-steps">
            {processSteps.map((step, index) => (
              <article className="about-process-step" key={step.title}>
                <img src={step.image} alt={step.alt} loading="lazy" />
                <span className="about-index">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about-statement" aria-labelledby="statement-title">
          <img
            src="/photos/13.jpg"
            alt="A welcoming living room touched by natural evening light"
            loading="lazy"
          />
          <div>
            <p className="about-eyebrow">Made for living</p>
            <h2 id="statement-title">
              “Furniture becomes meaningful through the moments we share around it.”
            </h2>
            <p>
              From quiet mornings to family gatherings, we are inspired by the everyday moments that make
              a house feel like home.
            </p>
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
