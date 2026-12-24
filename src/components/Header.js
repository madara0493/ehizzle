"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

// The dropdown menus. "unavailable" items show the notice instead of going anywhere.
const MENUS = [
  {
    key: "shirts",
    label: "Shirts",
    items: [
      { label: "All shirts", href: "/#shirts" },
      { label: "T-shirts", href: "/#shirts" },
      { label: "Polos", unavailable: "Polos" },
      { label: "Long-sleeve", unavailable: "Long-sleeve shirts" },
    ],
  },
  {
    key: "joggers",
    label: "Joggers",
    items: [
      { label: "All joggers", href: "/#joggers" },
      { label: "Fleece", href: "/#joggers" },
      { label: "Slim-fit", unavailable: "Slim-fit joggers" },
      { label: "Tapered", unavailable: "Tapered joggers" },
      { label: "Cargo", unavailable: "Cargo joggers" },
    ],
  },
];

export default function Header() {
  const { itemCount, openCart, showToast } = useCart();
  const { user, profile, signOut } = useAuth();
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState(null); // which dropdown is open: "shirts", "joggers" or null
  const navRef = useRef(null);

  // Close the dropdown when clicking outside it, or pressing Escape.
  useEffect(() => {
    function onClick(event) {
      if (navRef.current && !navRef.current.contains(event.target)) setOpenMenu(null);
    }
    function onKey(event) {
      if (event.key === "Escape") setOpenMenu(null);
    }
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  async function handleLogout() {
    await signOut();
    router.refresh();
    showToast("You have been logged out.");
  }

  function handleItemClick(event, item) {
    setOpenMenu(null);
    if (item.unavailable) {
      event.preventDefault();
      showToast(`${item.unavailable} are unavailable at the moment.`);
    }
  }

  return (
    <header className="site-header">
      <Link href="/" className="logo-link" aria-label="Ehizzle home">
        <Image src="/images/logo.png" alt="Ehizzle" width={480} height={272} className="logo" priority />
      </Link>

      <nav className="main-nav" aria-label="Main" ref={navRef}>
        {MENUS.map((menu) => (
          <div className="menu-item" key={menu.key}>
            <button
              type="button"
              className="menu-trigger"
              aria-expanded={openMenu === menu.key}
              aria-haspopup="true"
              onClick={() => setOpenMenu(openMenu === menu.key ? null : menu.key)}
            >
              {menu.label}
            </button>
            {openMenu === menu.key && (
              <ul className="dropdown">
                {menu.items.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href || "#"} onClick={(e) => handleItemClick(e, item)}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
        <Link href="/#shirts" className="nav-link">New arrivals</Link>
      </nav>

      <div className="header-actions">
        {user ? (
          <>
            {profile && ["ceo", "staff", "admin"].includes(profile.role) && (
              <Link href="/admin" className="nav-link">Admin</Link>
            )}
            <span className="header-user">Hi, {profile?.username ?? "there"}</span>
            <button type="button" className="nav-link link-button" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <Link href="/login" className="nav-link">Log in</Link>
        )}
        <button type="button" id="cart-button" className="nav-link cart-button" onClick={openCart}>
          Cart ({itemCount})
        </button>
      </div>
    </header>
  );
}
