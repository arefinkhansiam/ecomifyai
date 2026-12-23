import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { useLanguage } from "@/lib/i18n";
import { Loader2, Camera, User as UserIcon, Crown, Shield, Bell, Plug, Gift, Copy, Trash2, Mail, ChevronRight, Check, Globe, Store } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/settings")({
  component: ProfilePage,
});

const GRAD = "#155EEF";

const COUNTRIES = ["United States", "United Kingdom", "Canada", "Australia", "Bangladesh", "India", "Germany", "France", "Spain", "Brazil", "Japan", "Other"];
const TIMEZONES = ["UTC", "America/New_York", "America/Los_Angeles", "Europe/London", "Europe/Berlin", "Asia/Dhaka", "Asia/Kolkata", "Asia/Tokyo", "Australia/Sydney"];

function Card({ title, icon: Icon, children, accent }: { title: string; icon: any; children: React.ReactNode; accent?: string }) {
  return (
    <div className="rounded-xl border border-[#E4E4E7] bg-white p-5">
      <div className="flex items-center gap-2 border-b border-[#F4F4F5] pb-3">
        <Icon size={15} style={{ color: accent || "#155EEF" }} />
        <h5 className="text-[#09090B] m-0 text-[14px] font-semibold">{title}</h5>
      </div>
      <div className="mt-3.5">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <div className="text-sm font-semibold text-ink">{label}</div>
        {desc && <div className="text-xs" style={{ color: "var(--ink-soft)" }}>{desc}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors"
        style={{ background: checked ? "#155EEF" : "#CBD5E1" }}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

function ProfilePage() {
  const { user } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // Personal Profile fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [avatarPath, setAvatarPath] = useState<string | null>(null);

  // Store Information fields (central store identity)
  const storeLogoRef = useRef<HTMLInputElement>(null);
  const [storeName, setStoreName] = useState("");
  const [storeUrl, setStoreUrl] = useState("");
  const [storeOrderUrl, setStoreOrderUrl] = useState("");
  const [storeLogoUrl, setStoreLogoUrl] = useState<string | null>(null);
  const [uploadingStoreLogo, setUploadingStoreLogo] = useState(false);
  const [savingStore, setSavingStore] = useState(false);

  // Notifications
  const [notifyScan, setNotifyScan] = useState(true);
  const [notifyWeekly, setNotifyWeekly] = useState(true);
  const [notifyTips, setNotifyTips] = useState(true);

  // Stats
  const [stats, setStats] = useState<any>(null);
  const [showDelete, setShowDelete] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(async ({ data }) => {
      if (!data) return;
      const d: any = data;
      setFullName(d.full_name ?? "");
      setPhone(d.phone ?? "");
      setStoreName(d.business_name ?? d.store_name ?? "");
      setStoreUrl(d.website_url ?? "");
      setCountry(d.country ?? "");
      setTimezone(d.timezone ?? "UTC");
      setNotifyScan(d.notify_on_scan ?? true);
      setNotifyWeekly(d.notify_weekly_summary ?? true);
      setNotifyTips(d.notify_product_tips ?? true);
      setAvatarPath(d.avatar_url ?? null);
      if (d.avatar_url) {
        const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(d.avatar_url, 3600);
        setAvatarUrl(signed?.signedUrl ?? null);
      }
    });
    supabase.from("tryon_branding").select("*").eq("user_id", user.id).maybeSingle().then(async ({ data }: any) => {
      if (!data) return;
      if (data.store_name) setStoreName((prev) => data.store_name || prev);
      if (data.header_subtitle && /^https?:\/\//i.test(data.header_subtitle)) {
        setStoreOrderUrl(data.header_subtitle);
      }
      if (data.logo_url) {
        if (/^https?:\/\//i.test(data.logo_url)) {
          setStoreLogoUrl(data.logo_url);
        } else {
          const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(data.logo_url, 3600);
          if (signed?.signedUrl) setStoreLogoUrl(signed.signedUrl);
        }
      }
    });
    supabase.rpc("get_user_dashboard_stats", { uid: user.id }).then(({ data }) => setStats(data));
  }, [user]);

  const onAvatar = async (f: File | null) => {
    if (!f || !user) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) { toast.error("Use JPG, PNG or WebP"); return; }
    if (f.size > 4 * 1024 * 1024) { toast.error("Max 4MB"); return; }
    setUploading(true);
    try {
      const ext = f.name.split(".").pop();
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("avatars").upload(path, f, { upsert: true });
      if (error) throw error;
      await supabase.from("profiles").update({ avatar_url: path }).eq("id", user.id);
      setAvatarPath(path);
      const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(path, 3600);
      setAvatarUrl(signed?.signedUrl ?? null);
      toast.success("Avatar updated");
    } catch (e: any) { toast.error(e.message ?? "Upload failed"); }
    finally { setUploading(false); }
  };

  const saveProfile = async () => {
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("profiles").update({
      full_name: fullName, phone, country, timezone,
    } as any).eq("id", user.id);
    setBusy(false);
    if (error) toast.error(error.message); else toast.success(t("settings.personal_saved", "Personal account information saved"));
  };

  const onStoreLogo = async (f: File | null) => {
    if (!f || !user) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) { toast.error("Use JPG, PNG or WebP"); return; }
    if (f.size > 4 * 1024 * 1024) { toast.error("Max 4MB"); return; }
    setUploadingStoreLogo(true);
    try {
      const ext = f.name.split(".").pop();
      const path = `${user.id}/store-logo-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("avatars").upload(path, f, { upsert: true });
      if (error) throw error;
      await supabase.from("tryon_branding").upsert({
        user_id: user.id,
        logo_url: path,
      } as any, { onConflict: "user_id" });
      const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(path, 3600);
      setStoreLogoUrl(signed?.signedUrl ?? null);
      toast.success(t("settings.logo_updated", "Store logo updated"));
    } catch (e: any) { toast.error(e.message ?? "Upload failed"); }
    finally { setUploadingStoreLogo(false); }
  };

  const saveStoreInfo = async () => {
    if (!user) return;
    setSavingStore(true);
    try {
      const cleanDest = storeOrderUrl.trim() || storeUrl.trim();
      const [{ error: pErr }, { error: bErr }] = await Promise.all([
        supabase.from("profiles").update({
          business_name: storeName.trim(),
          store_name: storeName.trim(),
          website_url: cleanDest || null,
        } as any).eq("id", user.id),
        supabase.from("tryon_branding").upsert({
          user_id: user.id,
          store_name: storeName.trim() || null,
          header_subtitle: storeOrderUrl.trim() || null,
        } as any, { onConflict: "user_id" }),
      ]);
      if (pErr) throw pErr;
      if (bErr) throw bErr;
      toast.success(t("settings.store_saved", "Store information saved"));
    } catch (e: any) {
      toast.error(e?.message || "Could not save store information");
    } finally {
      setSavingStore(false);
    }
  };

  const saveNotifications = async () => {
    if (!user) return;
    const { error } = await supabase.from("profiles").update({
      notify_on_scan: notifyScan, notify_weekly_summary: notifyWeekly, notify_product_tips: notifyTips,
    } as any).eq("id", user.id);
    if (error) toast.error(error.message); else toast.success("Preferences saved");
  };

  const sendReset = async () => {
    if (!user?.email) return;
    const { error } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo: `${window.location.origin}/auth` });
    if (error) toast.error(error.message); else toast.success("Password reset email sent");
  };

  const sendChangeEmail = async () => {
    toast.info("To change your email, contact support — secure email changes require verification.");
  };

  const deleteAccount = async () => {
    if (!user) return;
    setBusy(true);
    await supabase.auth.signOut();
    setBusy(false);
    window.location.href = "/";
    toast.info("Account deletion requested. Contact support to complete deletion.");
  };

  const plan = stats?.plan ?? "free";
  const slotsUsed = stats?.ar_slots_used ?? 0;
  const slotLimit = stats?.plan_limit ?? 1;
  const isPaid = plan !== "free";
  const initial = (fullName || user?.email || "?")[0].toUpperCase();
  const referralLink = typeof window !== "undefined" ? `${window.location.origin}/auth?mode=signup&ref=${user?.id?.slice(0, 8)}` : "";
  

  return (
    <DashboardShell title="Profile">
      <div className="max-w-3xl space-y-4">
        {/* A — Personal Account Information */}
        <Card title={t("settings.personal_title", "Personal Account Information")} icon={UserIcon}>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <div className="w-14 h-14 rounded-full overflow-hidden grid place-items-center text-white font-display font-extrabold text-lg" style={{ background: GRAD }}>
                {avatarUrl ? <img src={avatarUrl} alt="" className="w-full h-full object-cover" /> : initial}
              </div>
              <button onClick={() => fileRef.current?.click()} disabled={uploading}
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full grid place-items-center text-white shadow" style={{ background: GRAD }}>
                {uploading ? <Loader2 size={10} className="animate-spin" /> : <Camera size={10} />}
              </button>
              <input ref={fileRef} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={(e) => onAvatar(e.target.files?.[0] ?? null)} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display font-bold text-ink text-sm truncate">{fullName || user?.email}</div>
              <div className="text-xs truncate" style={{ color: "var(--ink-soft)" }}>{user?.email}</div>
              <button onClick={() => fileRef.current?.click()} className="mt-1 text-[11px] font-semibold text-primary">
                {t("settings.change_photo", "Change photo")}
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={t("settings.full_name", "Full name")}><input className="input-base" value={fullName} onChange={(e) => setFullName(e.target.value)} /></Field>
            <Field label={t("settings.personal_email", "Personal email")}>
              <div className="flex gap-2">
                <input className="input-base flex-1" value={user?.email ?? ""} disabled />
                <button onClick={sendChangeEmail} className="btn-ghost text-xs whitespace-nowrap"><Mail size={12} /> {t("settings.change", "Change")}</button>
              </div>
            </Field>
            <Field label={t("settings.phone", "Phone")}><input className="input-base" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 000 0000" /></Field>
            <Field label={t("settings.country", "Country")}>
              <select className="input-base" value={country} onChange={(e) => setCountry(e.target.value)}>
                <option value="">{t("settings.select", "Select…")}</option>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label={t("settings.timezone", "Timezone")}>
              <select className="input-base" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                {TIMEZONES.map((tz) => <option key={tz}>{tz}</option>)}
              </select>
            </Field>
          </div>
          <button onClick={saveProfile} disabled={busy} className="btn-primary mt-5">
            {busy && <Loader2 size={14} className="animate-spin" />} {t("settings.save_personal", "Save personal info")}
          </button>
        </Card>

        {/* B — Store Information (Central Store Identity) */}
        <Card title={t("settings.store_title", "Store Information")} icon={Store}>
          <p className="text-xs text-[#71717A] m-0 mb-4">
            {t("settings.store_desc", "Your central store identity used across the Try-On page, Share Cards, and default checkout links.")}
          </p>
          <div className="flex items-center gap-3 flex-wrap mb-5">
            <div className="relative">
              <div className="w-14 h-14 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] overflow-hidden grid place-items-center">
                {storeLogoUrl ? (
                  <img src={storeLogoUrl} alt={storeName || "Store logo"} className="w-full h-full object-cover" />
                ) : (
                  <Store size={20} className="text-[#155EEF]" />
                )}
              </div>
              <button
                type="button"
                onClick={() => storeLogoRef.current?.click()}
                disabled={uploadingStoreLogo}
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full grid place-items-center text-white shadow bg-[#155EEF]"
              >
                {uploadingStoreLogo ? <Loader2 size={10} className="animate-spin" /> : <Camera size={10} />}
              </button>
              <input
                ref={storeLogoRef}
                type="file"
                hidden
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => onStoreLogo(e.target.files?.[0] ?? null)}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-[#09090B] text-sm truncate">
                {storeName || t("settings.your_store", "Your Store")}
              </div>
              <button
                type="button"
                onClick={() => storeLogoRef.current?.click()}
                className="mt-1 text-[11px] font-semibold text-[#155EEF]"
              >
                {t("settings.upload_logo", "Upload store logo")}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={t("settings.store_name", "Store name")}>
              <input
                className="input-base"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Easibie Fashion"
              />
            </Field>
            <Field label={t("settings.store_url", "Store URL")}>
              <input
                className="input-base"
                type="url"
                value={storeUrl}
                onChange={(e) => setStoreUrl(e.target.value)}
                placeholder="https://yourstore.com"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label={t("settings.store_dest_url", "Store / Order Destination URL")}>
                <input
                  className="input-base"
                  type="url"
                  value={storeOrderUrl}
                  onChange={(e) => setStoreOrderUrl(e.target.value)}
                  placeholder="https://yourstore.com/checkout or https://wa.me/..."
                />
              </Field>
            </div>
          </div>
          <button
            type="button"
            onClick={saveStoreInfo}
            disabled={savingStore}
            className="btn-primary mt-5"
          >
            {savingStore && <Loader2 size={14} className="animate-spin" />} {t("settings.save_store", "Save store info")}
          </button>
        </Card>

        {/* C — Plan & Usage */}
        <Card title="Plan and usage" icon={Crown} accent="#155EEF">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="px-3 py-1 rounded-full text-xs font-bold text-white uppercase tracking-wide" style={{ background: isPaid ? GRAD : "#64748B" }}>
              {plan}
            </span>
            {plan !== "growth" && <Link to="/dashboard/billing" className="btn-primary text-xs">Upgrade plan</Link>}
          </div>
          <div className="mt-5">
            <div className="text-xs text-muted uppercase tracking-wide">Try-On slots used (permanent)</div>
            <div className="font-display font-extrabold text-2xl mt-1" style={{ background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{slotsUsed} of {slotLimit}</div>
            <div className="mt-2 h-2 rounded-full overflow-hidden" style={{ background: "#E2E8F0" }}>
              <div className="h-full" style={{ width: `${Math.min(100, (slotsUsed / Math.max(1, slotLimit)) * 100)}%`, background: GRAD }} />
            </div>
            <p className="text-xs mt-2" style={{ color: "var(--ink-soft)" }}>Deleting a Try-On product does not refund your slot.</p>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-5 text-center">
            <Mini label="Products" value={stats?.total_products ?? 0} />
            <Mini label="Embeds" value={stats?.total_embeds ?? 0} />
            <Mini label="Sessions / month" value={stats?.sessions_this_month ?? 0} />
          </div>
          <Link to="/dashboard/billing" className="btn-ghost text-xs mt-5"><ChevronRight size={12} /> Billing history</Link>
        </Card>

        {/* C — Notifications */}
        <Card title="Notification preferences" icon={Bell}>
          <Toggle checked={notifyScan} onChange={setNotifyScan} label="Email me when someone opens my Try-On" />
          <Toggle checked={notifyWeekly} onChange={setNotifyWeekly} label="Weekly analytics summary email" />
          <Toggle checked={notifyTips} onChange={setNotifyTips} label="Product tips and feature updates" />
          <button onClick={saveNotifications} className="btn-primary mt-3">Save preferences</button>
        </Card>

        {/* D — Security */}
        <Card title="Security" icon={Shield}>
          <button onClick={sendReset} className="btn-ghost">Change password (email me a reset link)</button>
          <div className="mt-5">
            <div className="text-xs uppercase tracking-wide text-muted">Active sessions</div>
            <p className="text-sm mt-1" style={{ color: "var(--ink-soft)" }}>Session management coming soon.</p>
          </div>
          <button onClick={() => setShowDelete(true)} className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border" style={{ borderColor: "#EF4444", color: "#EF4444" }}>
            <Trash2 size={14} /> Delete account
          </button>
        </Card>

        {/* E — Language & Localization */}
        <Card title="Dashboard Language" icon={Globe}>
          <p className="text-sm text-[#71717A] m-0">
            Switch your merchant dashboard between English and Bangla (বাংলা).
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                lang === "en" ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]" : "border-[#E4E4E7] bg-white text-[#52525B]"
              }`}
            >
              English (EN)
            </button>
            <button
              type="button"
              onClick={() => setLang("bn")}
              className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                lang === "bn" ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]" : "border-[#E4E4E7] bg-white text-[#52525B]"
              }`}
            >
              বাংলা (Bangla)
            </button>
          </div>
        </Card>

        {/* F — Integrations */}
        <Card title="Integrations" icon={Plug}>
          <div className="space-y-3">
            <Integration name="Shopify" desc="Auto-insert Try-On button on product pages via Liquid snippet." />
            <Integration name="WooCommerce" desc="Drop-in widget for any WordPress + WooCommerce store." />
            <Integration name="Wix / Squarespace / Webflow" desc="Paste the universal script into any HTML / code block." />
            <Integration name="Custom website" desc="Use the one-line script tag on any HTML page." />
          </div>
        </Card>

        {/* F — Referral */}
        <Card title="Refer a friend" icon={Gift}>
          <p className="text-sm" style={{ color: "var(--ink-soft)" }}>Invite friends, earn free months. Coming soon — share your link to be first in line.</p>
          <div className="mt-3 flex gap-2">
            <input className="input-base flex-1" value={referralLink} readOnly />
            <button onClick={() => { navigator.clipboard.writeText(referralLink); setCopiedRef(true); setTimeout(() => setCopiedRef(false), 1500); }} className="btn-primary text-xs">
              {copiedRef ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
            </button>
          </div>
        </Card>
      </div>

      {showDelete && (
        <div className="fixed inset-0 z-50 grid place-items-center p-6 bg-black/50" onClick={() => setShowDelete(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-ink">Delete your account?</h3>
            <p className="text-sm mt-3 text-ink">This permanently removes your Try-On products, analytics and profile. This cannot be undone.</p>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowDelete(false)} className="btn-ghost flex-1">Cancel</button>
              <button onClick={deleteAccount} className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white" style={{ background: "#EF4444" }}>
                <Trash2 size={14} /> Yes, delete
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="text-xs text-muted uppercase tracking-wide">{label}</label><div className="mt-1">{children}</div></div>;
}
function Mini({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl p-3" style={{ background: "rgba(2,132,199,0.06)", border: "1px solid rgba(2,132,199,0.15)" }}>
      <div className="font-display font-extrabold text-xl text-ink">{value.toLocaleString()}</div>
      <div className="text-[10px] uppercase tracking-wide" style={{ color: "var(--muted)" }}>{label}</div>
    </div>
  );
}
function Integration({ name, desc }: { name: string; desc: string }) {
  const [connected, setConnected] = useState(false);
  return (
    <div className="flex items-center justify-between gap-4 p-3 rounded-xl" style={{ background: "rgba(2,132,199,0.04)", border: "1px solid rgba(2,132,199,0.12)" }}>
      <div>
        <div className="text-sm font-semibold text-ink">{name}</div>
        <div className="text-xs" style={{ color: "var(--ink-soft)" }}>{desc}</div>
      </div>
      <button onClick={() => { setConnected(!connected); toast.info(connected ? `${name} disconnected (demo)` : `${name} connect flow coming soon`); }} className="btn-ghost text-xs">{connected ? "Disconnect" : "Connect"}</button>
    </div>
  );
}
