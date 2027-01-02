import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SvgIcon from "../components/SvgIcon";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { useShoppingCart } from '../contexts/CartContext';
import { useCartModal } from "../contexts/CartModalContext";

import LessonButton from "../components/LessonButton";
// The cart modal is only needed once someone opens the bag, so load it on demand.
const ShoppingCart = dynamic(() => import("../components/ShoppingCart"), { ssr: false });

const MainHeader = () => {
  const { cartOpen, openCart, closeCart } = useCartModal();
  const { cartCount } = useShoppingCart();
  const { asPath } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close the small-screen menu on navigation, Escape, or a click/tap outside it.
  useEffect(() => { setMenuOpen(false); }, [asPath]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    const onPointer = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  // A nested route still highlights its section; only the exact page is current.
  const currentPath = asPath.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const activeItem = currentPath.split("/")[1] || "home";
  const desktopLinkProps = (href, key) => ({
    href,
    className: activeItem === key ? "desktop-nav-link active" : "desktop-nav-link",
    "aria-current": currentPath === href ? "page" : undefined,
  });
  const cartLabel = cartCount > 0 ? `Open shopping bag, ${cartCount} items` : "Open shopping bag";

  return (
    <header className="ui inverted segment navbar">
      <div className="ui inverted pointing secondary menu">
        <nav className="hide-header" aria-label="Main">
          <Link {...desktopLinkProps("/", "home")}>
            Home
          </Link>
          <Link {...desktopLinkProps("/about", "about")}>
            About
          </Link>
          <Link {...desktopLinkProps("/tutorials", "tutorials")}>
            Tutorials
          </Link>
          <Link href="/" aria-label="Tali Rubinstein - Home">
            <Image
              alt=""
              src="/img/talilogo.png"
              width={245}
              height={79}
              sizes="245px"
              loading="lazy"
              className="ui centered image"
            />
          </Link>
          <Link {...desktopLinkProps("/blog", "blog")}>
            Blog
          </Link>
          <Link {...desktopLinkProps("/book-bundle", "book-bundle")}>
            Store
          </Link>
          <Link {...desktopLinkProps("/contact", "contact")}>
            Contact
          </Link>
          <div className="header-buttons">
            <LessonButton />
            <button type="button" className="ui button cart-button" onClick={openCart} aria-label={cartLabel}>
              <SvgIcon name="shopping-bag" />
              {cartCount > 0 && <div className="ui red floating circular label">{cartCount}</div>}
            </button>
          </div>
        </nav>
        <Link aria-label="Tali Rubinstein - Home" href="/">
          <Image
            className="ui centered image header-burger"
            src="/img/talilogo.png"
            alt=""
            width={245}
            height={79}
            sizes="(max-width: 768px) 200px, 245px"
            priority
          />
        </Link>
        <div className="burger-menu" ref={menuRef}>
          <button
            type="button"
            className="burger-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <SvgIcon name="bars" />
          </button>
          {menuOpen && (
            <nav id="mobile-nav" className="mobile-nav" aria-label="Main">
              <ul>
                {[
                  ["/", "Home", "home"],
                  ["/tutorials", "Tutorials", "tutorials"],
                  ["/about", "About", "about"],
                  ["/blog", "Blog", "blog"],
                  ["/book-bundle", "Store", "book-bundle"],
                  ["/contact", "Contact", "contact"],
                  ["/book-lesson", "Book a Lesson", null],
                ].map(([href, label, key]) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className={key && activeItem === key ? "active" : ""}
                      aria-current={key && currentPath === href ? "page" : undefined}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
        <button type="button" className="ui button cart-button-mobile" onClick={openCart} aria-label={cartLabel}>
          <SvgIcon name="shopping-bag" />
          {cartCount > 0 && <div className="ui red floating circular label">{cartCount}</div>}
        </button>
      </div>
      {cartOpen && <ShoppingCart open={cartOpen} onClose={closeCart} />}
    </header>
  );
};

export default MainHeader;
