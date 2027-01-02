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
    <header className="sticky top-3 z-50 mx-3 md:mx-6 pointer-events-none">
      <div
        className={[
          "pointer-events-auto relative mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-4 overflow-hidden rounded-full border border-[#E3D8C8] px-5 md:px-6 backdrop-blur-lg transition-colors duration-300",
          scrolled ? "bg-[#F7F2EA]/92" : "bg-[#F7F2EA]/85",
        ].join(" ")}
      >
        {/* Left: Brand Logo Lockup */}
        <BrandLogo
          variant="lockup"
          size="sm"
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
                  "relative py-1 text-[13px] uppercase tracking-[0.12em] transition-colors",
                  active
                    ? "font-medium text-terracotta-dark"
                    : "text-espresso/80 hover:text-espresso",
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
        <div className="flex items-center gap-1 sm:gap-1.5">
          <AnimatePresence initial={false}>
            {searchOpen ? (
              <motion.form
                key="inline-search-form"
                layoutId="navbar-search-pill"
                transition={SOFT_SPRING}
                onSubmit={handleSearchSubmit}
                className="absolute inset-x-3 top-1/2 z-20 flex -translate-y-1/2 items-center gap-2 rounded-full border border-[#E3D8C8] bg-[#FBF8F3] px-3.5 py-1.5 md:static md:inset-auto md:w-60 md:translate-y-0"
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
                    placeholder="Search blooms..."
                    aria-label="Search blooms"
                    autoFocus
                    className="w-full bg-transparent text-[13px] text-espresso placeholder:text-muted/65 focus:outline-none"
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
                aria-label="Search blooms"
                className="flex h-11 w-11 items-center justify-center rounded-full text-espresso hover:bg-sand cursor-pointer"
              >
                <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
              </motion.button>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            whileTap={{ scale: TAP_SCALE }}
            onClick={openCart}
            aria-label={`Open shopping bag (${itemCount} items)`}
            className="relative flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-2.5 text-espresso transition-colors hover:bg-sand cursor-pointer"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
            <span aria-live="polite" className="sr-only">
              {itemCount} {itemCount === 1 ? "item" : "items"} in bag
            </span>
            <AnimatePresence mode="popLayout">
              {itemCount > 0 && (
                <motion.span
                  key={itemCount}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: [1, 1.25, 1] }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.3, ease: ARTISAN_EASE }}
                  aria-hidden="true"
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-espresso px-1.5 text-[10px] font-semibold tabular-nums text-cream"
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
            className="flex h-11 w-11 items-center justify-center rounded-full text-espresso transition-colors hover:bg-sand cursor-pointer md:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </motion.button>
        </div>

        {/* Scroll-driven terracotta thread progress bar tucked along bottom edge */}
        <ThreadProgress />
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="pointer-events-auto fixed inset-0 z-50 flex justify-end md:hidden">
            <motion.div
              key="mobile-backdrop"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-espresso/40 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.nav
              key="mobile-drawer"
              variants={drawerRightVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative z-10 flex h-full w-72 flex-col justify-between border-l border-[#E3D8C8] bg-[#F7F2EA] p-6"
              aria-label="Mobile navigation"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#E3D8C8] pb-4">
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
                  className="mt-8 flex flex-col gap-5"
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
                            "relative inline-block pb-1 font-serif text-[26px] transition-colors",
                            active
                              ? "italic text-terracotta-dark"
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
              <div className="border-t border-[#E3D8C8] pt-4 text-[12px] uppercase tracking-[0.12em] text-muted">
                Handmade crochet blooms
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
