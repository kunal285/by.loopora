"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import BrandLogo from "@/components/ui/BrandLogo";
import ThreadProgress from "@/components/motion/ThreadProgress";
import {
  ARTISAN_EASE,
  DURATION,
  SOFT_SPRING,
  TAP_SCALE,
  backdropVariants,
  drawerRightVariants,
  staggerContainer,
  fadeUpVariants,
} from "@/lib/motion-config";

const NAV_LINKS = [
  { href: "/shop", label: "Shop", match: "/shop" },
  { href: "/#collections", label: "Collections", match: "/#collections" },
  { href: "/story", label: "Story", match: "/story" },
  { href: "/custom", label: "Custom", match: "/custom" },
];

export default function Navbar({ brandName = "loopora" }) {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openCart } = useCart();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);
  });

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [searchOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header
      className={[
        "sticky top-0 z-40 border-b border-line transition-colors duration-300",
        scrolled
          ? "bg-cream/92 backdrop-blur-md shadow-[var(--shadow-warm)]"
          : "bg-cream/85 backdrop-blur-sm",
      ].join(" ")}
    >
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo Lockup */}
        <BrandLogo
          variant="lockup"
          size="md"
          tone="dark"
          brandName={brandName}
          priority
        />

        {/* Center: Desktop Links with shared layoutId underline */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.match === "/shop"
                ? pathname === "/shop"
                : pathname.startsWith(link.match);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={[
                  "relative py-1 text-[14px] tracking-[0.02em] transition-colors",
                  active
                    ? "font-medium text-terracotta-dark"
                    : "text-espresso/85 hover:text-espresso",
                ].join(" ")}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="desktop-nav-underline"
                    transition={SOFT_SPRING}
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-terracotta-dark"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Inline Expanding Search, Bag & Mobile Menu */}
        <div className="flex items-center gap-1 sm:gap-2">
          <AnimatePresence initial={false}>
            {searchOpen ? (
              <motion.form
                key="inline-search-form"
                layoutId="navbar-search-pill"
                transition={SOFT_SPRING}
                onSubmit={handleSearchSubmit}
                className="absolute inset-x-4 top-1/2 z-20 flex -translate-y-1/2 items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 shadow-[var(--shadow-warm)] md:static md:inset-auto md:w-64 md:translate-y-0 md:shadow-none"
              >
                <Search
                  className="h-4 w-4 shrink-0 text-terracotta-dark"
                  strokeWidth={1.5}
                />
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, delay: 0.06, ease: ARTISAN_EASE }}
                  className="flex flex-1 items-center gap-2"
                >
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search pieces..."
                    aria-label="Search pieces"
                    autoFocus
                    className="w-full bg-transparent text-[14px] text-espresso placeholder:text-muted/60 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    aria-label="Close search"
                    className="rounded-full p-1 text-muted transition-colors hover:bg-sand hover:text-espresso cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </motion.div>
              </motion.form>
            ) : (
              <motion.button
                key="inline-search-trigger"
                layoutId="navbar-search-pill"
                transition={SOFT_SPRING}
                type="button"
                whileTap={{ scale: TAP_SCALE }}
                onClick={() => setSearchOpen(true)}
                aria-label="Search pieces"
                className="rounded-full p-2 text-espresso hover:bg-sand cursor-pointer"
              >
                <Search className="h-5 w-5" strokeWidth={1.5} />
              </motion.button>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            whileTap={{ scale: TAP_SCALE }}
            onClick={openCart}
            aria-label={`Open shopping bag (${itemCount} items)`}
            className="relative flex items-center gap-1.5 rounded-full px-3 py-2 text-espresso transition-colors hover:bg-sand cursor-pointer"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
            <AnimatePresence mode="popLayout">
              {itemCount > 0 && (
                <motion.span
                  key={itemCount}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: [1, 1.25, 1] }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.3, ease: ARTISAN_EASE }}
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-terracotta-dark px-1.5 text-[11px] font-semibold tabular-nums text-cream"
                >
                  {itemCount}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: TAP_SCALE }}
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-full p-2 text-espresso transition-colors hover:bg-sand cursor-pointer md:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </motion.button>
        </div>
      </div>

      {/* Scroll-driven terracotta thread progress bar */}
      <ThreadProgress />

      {/* Mobile Navigation Drawer (slides from right) */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex justify-end md:hidden">
            <motion.div
              key="mobile-backdrop"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-espresso/30 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.nav
              key="mobile-drawer"
              variants={drawerRightVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative z-10 flex h-full w-72 flex-col justify-between border-l border-line bg-cream p-6 shadow-[var(--shadow-warm)]"
              aria-label="Mobile navigation"
            >
              <div>
                <div className="flex items-center justify-between border-b border-line pb-4">
                  <BrandLogo
                    variant="lockup"
                    size="sm"
                    tone="dark"
                    brandName={brandName}
                    href={null}
                  />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="rounded-full p-2 text-espresso hover:bg-sand cursor-pointer"
                  >
                    <X className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                </div>
                <motion.div
                  variants={staggerContainer(0.06, 0.08)}
                  initial="hidden"
                  animate="visible"
                  className="mt-6 flex flex-col gap-4"
                >
                  {NAV_LINKS.map((link) => {
                    const active =
                      link.match === "/shop"
                        ? pathname === "/shop"
                        : pathname.startsWith(link.match);
                    return (
                      <motion.div key={link.label} variants={fadeUpVariants(12)}>
                        <Link
                          href={link.href}
                          onClick={() => setMobileOpen(false)}
                          className={[
                            "relative inline-block pb-1 font-serif text-[22px] transition-colors",
                            active
                              ? "text-terracotta-dark"
                              : "text-espresso hover:text-terracotta-dark",
                          ].join(" ")}
                        >
                          {link.label}
                          {active && (
                            <motion.span
                              layoutId="mobile-nav-underline"
                              transition={SOFT_SPRING}
                              className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-terracotta-dark"
                            />
                          )}
                        </Link>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </div>
              <div className="border-t border-line pt-4 text-[13px] text-muted">
                Small-batch handmade pieces, crafted loop by loop.
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
