import Link from "next/link";
import { whatsappLink } from "@/lib/data/site";

const WHATSAPP_PATH =
  "M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.5 0 .1 5.4.1 12c0 2.1.6 4.1 1.6 5.9L0 24l6.3-1.7a12 12 0 0 0 5.8 1.5h.1c6.6 0 12-5.4 12-12 0-3.2-1.3-6.1-3.7-8.3ZM12.1 21.7a9.7 9.7 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.6 9.6 0 0 1-1.5-5.1c0-5.4 4.4-9.8 9.8-9.8a9.7 9.7 0 0 1 6.9 2.9 9.7 9.7 0 0 1 2.9 6.9c0 5.3-4.4 9.7-9.8 9.7Zm5.4-7.3c-.3-.1-1.6-.8-1.9-.9-.2-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.6.1a7.9 7.9 0 0 1-2.3-1.4 8.5 8.5 0 0 1-1.6-2c-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.8 1.6.7 2.2.7 3 .6.5-.1 1.6-.6 1.8-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3Z";

/**
 * Product card action row appended by site.js in the prototype:
 * View details link plus the circular WhatsApp chat button.
 */
export default function CardActions({
  slug,
  name,
  showIcon = true
}: {
  slug: string;
  name: string;
  showIcon?: boolean;
}) {
  const href = "/products/" + slug;
  const chatHref = whatsappLink("Hello Morning Woods, please share details about " + name);
  return (
    <div className="mw-actions">
      <Link
        className="viewProduct"
        href={href}
        aria-label={"View details for " + name}
        aria-haspopup="dialog"
      >
        {showIcon && (
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
        View details
      </Link>
      <a
        className="mw-card-chat"
        href={chatHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={"Ask about " + name + " on WhatsApp"}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={WHATSAPP_PATH} />
        </svg>
      </a>
    </div>
  );
}
