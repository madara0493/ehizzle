import Image from "next/image";
import Link from "next/link";
import AddToCart from "@/components/AddToCart";
import { formatPrice } from "@/lib/products";

// One product card. This is a "server component" (no "use client"):
// it is built on the server and sends plain HTML. Only AddToCart needs the browser.
export default function ProductCard({ product }) {
  const href = `/product/${product.id}`;
  return (
    <article className="product-card">
      <Link href={href} className="card-link">
        <Image src={product.image} alt={product.alt} width={800} height={1000} sizes="(max-width: 760px) 50vw, 25vw" />
      </Link>
      <div className="product-info">
        <h3><Link href={href}>{product.name}</Link></h3>
        <p className="colour">{product.colour}</p>
        <p className="price">{formatPrice(product.price)}</p>
        <AddToCart product={product} />
      </div>
    </article>
  );
}
