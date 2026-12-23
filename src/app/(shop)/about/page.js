import Link from "next/link";

export const metadata = {
  title: "About",
  description: "Ehizzle is a streetwear brand from Lagos making tees and joggers in black, white and red.",
};

export default function AboutPage() {
  return (
    <main className="page">
      <h1 className="page-title">About Ehizzle</h1>
      {/* Replace this text with your real brand story. */}
      <div className="prose">
        <p>Ehizzle is a streetwear brand from Lagos. We make tees and joggers in black, white and red, and every piece carries the crown.</p>
        <p>Our tees are cut oversized, with dropped shoulders. Our joggers are fleece, with a drawstring waist and ribbed cuffs. The range is small for now: tees and joggers.</p>
        <p>We deliver within Lagos.</p>
        <Link href="/#shirts" className="button button-red">Shop the collection</Link>
      </div>
    </main>
  );
}
