import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { EasibieLogo } from "@/components/EasibieLogo";
import { useAuth } from "@/lib/use-auth";
import { supabase } from "@/integrations/supabase/client";

const NAV_ITEMS = [
  { label: "Product", href: "#showcase" },
  { label: "Solutions", href: "#features" },
  { label: "How it works", to: "/how-it-works" as const },
  { label: "Pricing", href: "#pricing" },
  { label: "Resources", href: "#resources" },
];

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-sm border-b border-[#E8EBF0]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <EasibieLogo size="md" textColor="text-[#111111]" />

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                className="text-[14px] font-medium text-[#595959] hover:text-[#111111] transition-colors py-2"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                className="text-[14px] font-medium text-[#595959] hover:text-[#111111] transition-colors py-2"
              >
                {item.label}
              </a>
            ),
          )}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="text-[14px] font-medium text-[#111111] hover:text-[#155EEF] px-3 py-2 transition-colors"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center justify-center rounded-lg bg-[#155EEF] hover:bg-[#0647D9] text-white text-[14px] font-medium px-4 py-2.5 transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth"
                search={{ mode: "signin" }}
                className="text-[14px] font-medium text-[#111111] hover:text-[#155EEF] px-3 py-2 transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="inline-flex items-center justify-center rounded-lg bg-[#155EEF] hover:bg-[#0647D9] text-white text-[14px] font-medium px-4 py-2.5 transition-colors"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E8EBF0] text-[#111111] hover:bg-[#F6F7F9] transition-colors"
        >
          {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E8EBF0] bg-white px-5 py-5">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[44px] flex items-center px-3 rounded-lg text-[15px] font-medium text-[#111111] hover:bg-[#F6F7F9]"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[44px] flex items-center px-3 rounded-lg text-[15px] font-medium text-[#111111] hover:bg-[#F6F7F9]"
                >
                  {item.label}
                </a>
              ),
            )}
          </nav>
          <div className="mt-4 pt-4 border-t border-[#E8EBF0] flex flex-col gap-2.5">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#E8EBF0] text-[#111111] text-[14px] font-medium px-4"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                  }}
                  className="min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#155EEF] text-white text-[14px] font-medium px-4"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  search={{ mode: "signin" }}
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#E8EBF0] text-[#111111] text-[14px] font-medium px-4"
                >
                  Log in
                </Link>
                <Link
                  to="/auth"
                  search={{ mode: "signup" }}
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#155EEF] text-white text-[14px] font-medium px-4"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
