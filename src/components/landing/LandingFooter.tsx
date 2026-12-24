import { Link } from '@tanstack/react-router';
import { EasibieLogo } from '@/components/EasibieLogo';

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Platform Overview', to: '/product' },
      { label: 'AI Photo Try-On', to: '/product/ai-photo-try-on' },
      { label: 'Smart Size', to: '/product/smart-size' },
      { label: 'Size Guard', to: '/product/size-guard' },
      { label: 'Size Chart Management', to: '/product/size-chart-management' },
      { label: 'Complete Your Look', to: '/product/complete-your-look' },
      { label: 'Utility Tools', to: '/product/utility-tools' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'Features', to: '/features' },
      { label: 'How It Works', to: '/how-it-works' },
      { label: 'E-commerce Integration', to: '/integrations' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Log In', to: '/login' },
      { label: 'Get Started', to: '/signup' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Resources Hub', to: '/resources' },
      { label: 'Blog', to: '/resources/blog' },
      { label: 'Guides', to: '/resources/guides' },
      { label: 'Help Center', to: '/help' },
    ],
  },
  {
    title: 'Company & Legal',
    links: [
      { label: 'About Easibie', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
    ],
  },
] as const;

export function LandingFooter() {
  return (
    <footer className="bg-[#101114] text-white border-t border-white/10">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center" aria-label="Easibie Home">
              <EasibieLogo size="sm" textColor="#FFFFFF" />
            </Link>
            <p className="max-w-[290px] text-[14px] leading-[1.6] text-[#98A2B3]">
              AI Photo Try-On, intelligent sizing, and e-commerce utility tools built for modern
              clothing brands and online stores.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[12px] text-[#D0D5DD]">
              <span className="h-2 w-2 rounded-full bg-[#155EEF]" />
              One universal credit wallet across all tools
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-[13px] font-semibold tracking-wide text-white uppercase">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className="text-[14px] text-[#98A2B3] transition-colors hover:text-white"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <p className="text-[13px] text-[#98A2B3]">
            &copy; {new Date().getFullYear()} Easibie. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5 text-[13px] text-[#98A2B3]">
            <Link to="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link to="/help" className="hover:text-white transition-colors">
              Help
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
