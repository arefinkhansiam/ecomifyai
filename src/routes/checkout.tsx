import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { CheckCircle2, Info } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";
import { useAuth } from "@/lib/use-auth";
import { PLANS } from "@/components/PricingCards";

const searchSchema = z.object({ plan: z.enum(["starter", "pro", "growth"]).optional() });

export const Route = createFileRoute("/checkout")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Plan Summary — Easibie" }] }),
  component: Checkout,
});

function Checkout() {
  const { plan = "starter" } = Route.useSearch();
  const planDef = PLANS.find((p) => p.id === plan)!;
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isAuthed = mounted && !!user;

  return (
    <MarketingShell>
      <section className="py-20 px-6" style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 100%)" }}>
        <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h1 className="text-slate-800 font-display font-extrabold text-3xl">Plan Summary</h1>
            <p className="mt-3 text-slate-600">Review the features included in {planDef.name}.</p>
            <div className="mt-8 rounded-2xl p-8" style={{ background: "rgba(255,255,255,0.95)", border: "1px solid rgba(224,242,254,0.80)", boxShadow: "0 4px 24px -8px rgba(2,132,199,0.15)" }}>
              <div className="text-sm text-slate-500">{planDef.name}</div>
              <div className="font-display text-5xl font-extrabold text-slate-800 mt-1">{planDef.price}<span className="text-base text-slate-400 font-normal"> / month</span></div>
              <ul className="mt-6 space-y-3">
                {planDef.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-slate-700 text-sm">
                    <CheckCircle2 size={18} className="text-sky-500 shrink-0 mt-0.5" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="rounded-2xl p-8 h-fit" style={{ background: "rgba(255,255,255,0.95)", border: "1px solid rgba(224,242,254,0.80)", boxShadow: "0 4px 24px -8px rgba(2,132,199,0.15)" }}>
            <div className="flex items-center gap-2 text-sky-600 text-sm"><Info size={16} /> Workspace Plan Preview</div>
            <h3 className="text-slate-800 mt-2 font-display font-bold text-lg">Payment gateway not enabled</h3>
            <p className="text-sm mt-2 text-slate-500 leading-relaxed">
              External payment processing is not part of this environment. You can explore Easibie&apos;s Live AR, 3D Model Editor, and Calibration Studio on the Free workspace tier.
            </p>
            <button
              type="button"
              onClick={() => navigate({ to: isAuthed ? "/dashboard" : "/auth", search: isAuthed ? undefined : { mode: "signup" } })}
              className="w-full mt-6 py-3 px-4 rounded-xl font-semibold text-sm transition-colors"
              style={{ background: "#155EEF", color: "#fff", boxShadow: "0 12px 28px -12px rgba(21,94,239,0.50)" }}
            >
              {isAuthed ? "Go to Merchant Dashboard" : "Create Free Workspace"}
            </button>
            <p className="text-xs text-slate-400 mt-3 text-center">
              {isAuthed && user ? `Signed in as ${user.email}` : <Link to="/pricing" className="text-sky-600 hover:underline">Back to Pricing</Link>}
            </p>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
