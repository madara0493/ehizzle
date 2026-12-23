// ==========================================================
// products.js: every product is described ONCE, here.
// The home page, product pages, cart and checkout all read from this list.
// (Later, this data will move into a Supabase database.)
// ==========================================================

export const SIZES = ["S", "M", "L", "XL", "XXL"];

export const CATEGORY_NAMES = { shirts: "Shirts", joggers: "Joggers" };

export const PRODUCTS = [
  {
    id: "black-tee",
    category: "shirts",
    name: "Oversized tee",
    colour: "Black",
    price: 18000, // a plain number: no ₦ and no commas
    image: "/images/black-tee.jpg",
    alt: "Black Ehizzle oversized tee",
    description:
      "An oversized tee with dropped shoulders and a ribbed crew neck. The Ehizzle crown logo sits on the chest.",
    details: ["Oversized fit", "Crown logo on the chest", "Ehizzle label at the neck"],
  },
  {
    id: "white-tee",
    category: "shirts",
    name: "Oversized tee",
    colour: "White",
    price: 18000,
    image: "/images/white-tee.jpg",
    alt: "White Ehizzle oversized tee",
    description:
      "An oversized tee with dropped shoulders and a ribbed crew neck. The Ehizzle crown logo sits on the chest in black.",
    details: ["Oversized fit", "Crown logo on the chest", "Ehizzle label at the neck"],
  },
  {
    id: "black-joggers",
    category: "joggers",
    name: "Fleece joggers",
    colour: "Black",
    price: 28000,
    image: "/images/black-joggers.jpg",
    alt: "Black Ehizzle fleece joggers",
    description:
      "Fleece joggers with an elastic drawstring waist, side pockets and ribbed cuffs. The Ehizzle crown logo sits on the thigh.",
    details: ["Fleece fabric", "Elastic drawstring waist", "Side pockets", "Ribbed cuffs"],
  },
  {
    id: "red-joggers",
    category: "joggers",
    name: "Fleece joggers",
    colour: "Red",
    price: 28000,
    image: "/images/red-joggers.jpg",
    alt: "Red Ehizzle fleece joggers",
    description:
      "Fleece joggers with an elastic drawstring waist, side pockets and ribbed cuffs. The Ehizzle crown logo sits on the thigh.",
    details: ["Fleece fabric", "Elastic drawstring waist", "Side pockets", "Ribbed cuffs"],
  },
];

// Finds one product by its id, or returns undefined.
export function getProduct(id) {
  return PRODUCTS.find((product) => product.id === id);
}

// 28000 becomes "₦28,000"
export function formatPrice(amount) {
  return "₦" + amount.toLocaleString("en-NG");
}
