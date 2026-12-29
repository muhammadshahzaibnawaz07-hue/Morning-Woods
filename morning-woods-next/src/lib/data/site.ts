import type { HomeContent, SiteSettings } from "@/types";

/** WhatsApp number used for product and general enquiries. */
export const DEFAULT_WHATSAPP_NUMBER = "03018553717";

/** Default contact details. Empty values show the prototype's "not configured" state. */
export const defaultSettings: SiteSettings = {
  phone: "",
  whatsapp: DEFAULT_WHATSAPP_NUMBER,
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

/**
 * Convert a phone number to the international digits wa.me needs.
 * Local Pakistani numbers like 0301... become 92301...
 */
export function normalizeWhatsAppNumber(number = ""): string {
  let digits = number.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = "92" + digits.slice(1);
  return digits;
}

/** Build a WhatsApp link, mirroring the prototype's wa.me helper. */
export function whatsappLink(message: string, number = ""): string {
  const digits =
    normalizeWhatsAppNumber(number) || normalizeWhatsAppNumber(DEFAULT_WHATSAPP_NUMBER);
  return WHATSAPP_BASE + digits + "?text=" + encodeURIComponent(message);
}

export function productWhatsAppLink(productName: string, number = ""): string {
  return whatsappLink(
    "Hello Morning Woods, could you share more details about the " + productName + "?",
    number
  );
}
