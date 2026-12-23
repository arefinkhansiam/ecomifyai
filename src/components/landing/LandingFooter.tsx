import { Link } from "@tanstack/react-router";
import { EasibieLogo } from "@/components/EasibieLogo";

const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Virtual Try-On", to: "/try-ar" as const },
      { label: "Product Management", to: "/dashboard/products" as const },
      { label: "Analytics", to: "/dashboard/analytics" as const },
      { label: "Integrations", to: "/dashboard/shopify" as const },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about" as const },
      { label: "Contact", href: "mailto:support@easibie.app" },
      { label: "Resources", href: "/#resources" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", to: "/how-it-works" as const },
      { label: "Help", to: "/how-it-works" as const },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", to: "/privacy" as const },
      { label: "Terms of Service", to: "/terms" as const },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="bg-[#050505] text-white py-16">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_2fr] gap-12">
          <div>
            <EasibieLogo size="md" textColor="text-white" />
            <p className="mt-4 text-[14px] leading-relaxed text-[#A3A3A3] max-w-[280px]">
              AI Clothing Virtual Try-On, Smart Size, and Mix &amp; Match for modern apparel
              stores.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h4 className="text-[13px] font-semibold text-white mb-4">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      {item.to ? (
                        <Link
                          to={item.to}
                          className="text-[13px] text-[#A3A3A3] hover:text-white transition-colors"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <a
                          href={item.href}
                          className="text-[13px] text-[#A3A3A3] hover:text-white transition-colors"
                        >
                          {item.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#A3A3A3]">
          <div>© 2026 Easibie. All rights reserved.</div>
          <div>Built for AI clothing virtual try-on</div>
        </div>
      </div>
    </footer>
  );
}
