import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS, CATEGORY_NAMES } from "@/lib/products";

// The home page (address: /)
export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="hero-text">
          <h1>Streetwear made for Lagos</h1>
          <p>Tees and joggers in black, white and red. Order online and get it delivered anywhere in Lagos.</p>
          <div className="hero-buttons">
            <Link href="#shirts" className="button button-red">Shop shirts</Link>
            <Link href="#joggers" className="button button-outline">Shop joggers</Link>
          </div>
        </div>
        <div className="hero-image">
          <Image
            src="/images/hero-set.jpg"
            alt="Black Ehizzle tee with red Ehizzle joggers"
            width={1000}
            height={1000}
            priority
          />
        </div>
      </section>

      {/* One section per category. Add a category in products.js and it appears here. */}
      {Object.entries(CATEGORY_NAMES).map(([key, name]) => (
        <section className="collection" id={key} key={key}>
          <h2>{name}</h2>
          <div className="product-grid">
            {PRODUCTS.filter((product) => product.category === key).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
