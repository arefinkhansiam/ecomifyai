import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Mail, CheckCircle2, Send } from 'lucide-react';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';

export const Route = createFileRoute('/contact')({
  component: ContactPage,
});

function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [storeUrl, setStoreUrl] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <PublicPageLayout
      badge="Contact"
      title="Talk With the Easibie Team"
      description="Questions about onboarding, Shopify integration, or selecting a plan? Send us a note and we will follow up."
      showFinalCta={false}
    >
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[760px] px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-6 sm:p-8">
            {submitted ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#155EEF]" />
                <h2 className="text-[22px] font-bold text-[#101828]">Message Received</h2>
                <p className="text-[14.5px] text-[#667085]">
                  Thanks, {name}. Our team will reply to {email} shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#101828] pb-2 border-b border-[#EAECF0]">
                  <Mail className="h-4 w-4 text-[#155EEF]" />
                  Send a message
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-medium text-[#344054]">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rahman"
                      className="mt-1.5 w-full rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2.5 text-[14px] text-[#101828] focus:border-[#155EEF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#344054]">
                      Work Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@store.com"
                      className="mt-1.5 w-full rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2.5 text-[14px] text-[#101828] focus:border-[#155EEF] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#344054]">
                    Store URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={storeUrl}
                    onChange={(e) => setStoreUrl(e.target.value)}
                    placeholder="https://yourstore.com"
                    className="mt-1.5 w-full rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2.5 text-[14px] text-[#101828] focus:border-[#155EEF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#344054]">
                    How can we help?
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your clothing catalog or integration needs..."
                    className="mt-1.5 w-full rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2.5 text-[14px] text-[#101828] focus:border-[#155EEF] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-[10px] bg-[#155EEF] px-6 py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#104BCC] cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}
