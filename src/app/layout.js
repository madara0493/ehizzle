import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import Toast from "@/components/Toast";

// Page title and description for search engines and browser tabs.
export const metadata = {
  title: {
    default: "Ehizzle | Tees and joggers, delivered in Lagos",
    template: "%s | Ehizzle", // other pages set a title, and this adds "| Ehizzle"
  },
  description: "Ehizzle streetwear: tees and joggers in black, white and red. Delivery within Lagos.",
  icons: { icon: "/images/favicon.png" },
};

// The root layout wraps EVERY page. It holds the <html> and <body> tags.
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      {/* suppressHydrationWarning: browser extensions (like password managers) sometimes add
          attributes to <body> before React loads. This tells React to ignore that harmless difference. */}
      <body suppressHydrationWarning>
        <AuthProvider>
          <CartProvider>
            {children}
            <Toast />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
