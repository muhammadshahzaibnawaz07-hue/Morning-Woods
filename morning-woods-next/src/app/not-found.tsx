import Link from "next/link";

export default function NotFound() {
  return (
    <section className="split" style={{ minHeight: "60vh", padding: "8vw 6vw" }}>
      <div>
        <small>Morning Woods</small>
        <h1>Page not found</h1>
        <p>The page you asked for is not here. Explore the collection instead.</p>
        <Link className="btn" href="/">
          Back to home <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}
