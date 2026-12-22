import type { HomeContent, SiteSettings } from "@/types";

/** Default contact details. Empty values show the prototype's "not configured" state. */
export const defaultSettings: SiteSettings = {
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  contactImage: "/photos/embed/photos0.webp",
  mapsLocation: "",
  mapsUrl: "",
  socials: {
    instagram: "",
    facebook: "",
    tiktok: "",
    youtube: ""
  }
};

export const homeContent: HomeContent = {
  tourIntro: {
    small: "Morning Woods • House Tour",
    title: "Live in the Details",
    description: "Walk through our spaces and discover furniture designed for everyday living."
  },
  stats: [
    { end: 20, label: "Years of experience" },
    { end: 1200, label: "Homes furnished" },
    { end: 180, label: "Furniture designs" }
  ],
  reviewsTitle: "What our customers say",
  reelsTitle: "Inside Morning Woods"
};

export const navigation = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Categories", href: "/categories" },
  { label: "Products", href: "/products" },
  { label: "Contact", href: "/contact" }
];

export const WHATSAPP_BASE = "https://wa.me/";

/** Build a WhatsApp link, mirroring the prototype's wa.me helper. */
export function whatsappLink(message: string, number = ""): string {
  const digits = number.replace(/\D/g, "");
  return WHATSAPP_BASE + digits + "?text=" + encodeURIComponent(message);
}

export function productWhatsAppLink(productName: string, number = ""): string {
  return whatsappLink(
    "Hello Morning Woods, could you share more details about the " + productName + "?",
    number
  );
}
