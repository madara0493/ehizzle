import SimpleHeader from "@/components/SimpleHeader";

// Checkout pages get a simple header with no menu, so customers stay focused on paying.
export default function CheckoutLayout({ children }) {
  return (
    <>
      <SimpleHeader />
      {children}
    </>
  );
}
