import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

// Layout for the shop pages: home, product, about and contact.
// The (shop) folder name is in brackets, so it does NOT appear in the address.
export default function ShopLayout({ children }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
      <CartDrawer />
    </>
  );
}
