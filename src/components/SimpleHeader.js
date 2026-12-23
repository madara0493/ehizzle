import Image from "next/image";
import Link from "next/link";

// A plain header (logo and a way back) for checkout, login and sign-up pages.
export default function SimpleHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="logo-link" aria-label="Ehizzle home">
        <Image src="/images/logo.png" alt="Ehizzle" width={480} height={272} className="logo" priority />
      </Link>
      <Link href="/" className="nav-link">Back to shop</Link>
    </header>
  );
}
