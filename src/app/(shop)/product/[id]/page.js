import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/AddToCart";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS, CATEGORY_NAMES, getProduct, formatPrice } from "@/lib/products";

// The [id] folder name in square brackets means "any value here".
// /product/red-joggers -> id is "red-joggers"

// Tells Next.js which product pages exist, so it can build them ahead of time.
export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ id: product.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = getProduct(id);
  return { title: product ? `${product.name} (${product.colour})` : "Product not found" };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound(); // shows the standard "page not found" screen

  const others = PRODUCTS.filter((item) => item.id !== product.id).slice(0, 3);

  return (
    <main className="page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href={`/#${product.category}`}>{CATEGORY_NAMES[product.category]}</Link> / {product.name}, {product.colour}
      </nav>

      <div className="product-detail">
        <Image src={product.image} alt={product.alt} width={800} height={1000} className="product-detail-image" priority />
        <div className="product-detail-info">
          <h1>{product.name}</h1>
          <p className="colour">{product.colour}</p>
          <p className="price">{formatPrice(product.price)}</p>
          <p>{product.description}</p>
          <ul className="detail-list">
            {product.details.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <AddToCart product={product} />
        </div>
      </div>

      <section className="related">
        <h2>You may also like</h2>
        <div className="product-grid">
          {others.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
