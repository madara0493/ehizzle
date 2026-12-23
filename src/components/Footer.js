import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <nav className="footer-links" aria-label="Footer">
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
      </nav>
      <p>Delivery within Lagos only.</p>
      <p>This is a portfolio demo by Ehiremhen Osezele. No real payments are taken and prices are placeholders.</p>
    </footer>
  );
}
