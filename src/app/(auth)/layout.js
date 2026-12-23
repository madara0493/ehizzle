import SimpleHeader from "@/components/SimpleHeader";

// Login and sign-up pages share this simple layout.
export default function AuthLayout({ children }) {
  return (
    <>
      <SimpleHeader />
      {children}
    </>
  );
}
