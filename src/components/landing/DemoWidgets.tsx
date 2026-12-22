import { useState } from "react";
import { motion } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.jpg";

export function DemoComparison({ compact = false }: { compact?: boolean }) {
  const [reveal, setReveal] = useState(50);
  return (
    <div className="space-y-3">
      <div className={`relative overflow-hidden rounded-lg ${compact ? "h-32" : "h-60 sm:h-72"}`}>
        <img src={demoBefore} alt="Sample before try-on" width={320} height={320} loading={compact ? "eager" : "lazy"} className="h-full w-full object-cover" />
        <img src={demoAfter} alt="Sample after try-on" width={320} height={320} loading={compact ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - reveal}% 0 0)` }} />
        <div className="absolute inset-y-0 w-0.5 bg-surface" style={{ left: `${reveal}%` }} />
        <span className="absolute left-2 top-2 rounded bg-surface/90 px-2 py-1 text-[10px] text-foreground">After</span>
        <span className="absolute right-2 top-2 rounded bg-surface/90 px-2 py-1 text-[10px] text-foreground">Before</span>
      </div>
      <Slider aria-label="Compare before and after" value={[reveal]} onValueChange={(value) => setReveal(value[0] ?? 50)} min={0} max={100} step={1} />
      <div className="flex justify-between gap-2 text-[11px] text-muted-foreground">
        <span>Drag to compare · Sample result</span>
        <span>{reveal}%</span>
      </div>
    </div>
  );
}

export function DemoChart({ compact = false }: { compact?: boolean }) {
  const [period, setPeriod] = useState("7 days");
  const [selected, setSelected] = useState<number | null>(null);
  const values = period === "7 days" ? [28, 36, 32, 46, 52, 64, 86] : [42, 58, 36, 72, 62, 88, 98];
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-muted-foreground">Sample sessions</span>
        <div className="flex gap-1">
          {["7 days", "30 days"].map((label) => <button type="button" key={label} aria-pressed={period === label} onClick={() => { setPeriod(label); setSelected(null); }} className={`rounded px-2 py-1 text-[10px] ${period === label ? "bg-demo-blue text-primary-foreground" : "bg-demo-wash text-foreground"}`}>{label}</button>)}
        </div>
      </div>
      <div className={`flex items-end gap-2 ${compact ? "h-16" : "h-36"}`}>
        {values.map((value, index) => <motion.button type="button" key={`${period}-${index}`} aria-label={`Sample day ${index + 1}: ${value} sessions`} aria-pressed={selected === index} onClick={() => setSelected(index)} initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: index * 0.04 }} className="origin-bottom flex-1 rounded-t bg-demo-blue/70 hover:bg-demo-blue focus-visible:bg-demo-blue" style={{ height: `${value}%` }} />)}
      </div>
      <p aria-live="polite" className="m-0 text-[11px] text-muted-foreground">{selected === null ? `${period} · Select a bar to inspect sample activity` : `Sample day ${selected + 1}: ${values[selected]} sessions`}</p>
    </div>
  );
}

export function DemoButtonDesigner() {
  const [rounded, setRounded] = useState(true);
  const [label, setLabel] = useState("Try it on");
  const [clicked, setClicked] = useState(false);
  return <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
    <label className="block text-xs text-foreground">Button label<input aria-label="Button label" value={label} maxLength={30} onChange={(event) => { setLabel(event.target.value); setClicked(false); }} className="mt-1 w-full rounded border border-border bg-surface px-3 py-2 text-foreground" /></label>
    <button type="button" aria-pressed={rounded} onClick={() => setRounded(!rounded)} className="text-xs text-demo-blue">{rounded ? "Use square corners" : "Use rounded corners"}</button>
    <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={() => setClicked(true)} className={`block w-full bg-demo-blue px-4 py-3 text-sm text-primary-foreground ${rounded ? "rounded-full" : "rounded-md"}`}>{label || "Try it on"}</motion.button>
    <p role="status" className="m-0 text-xs text-muted-foreground">{clicked ? "Sample button clicked — your preview is ready." : "Interactive button preview · No store changes"}</p>
  </div>;
}

export function DemoCopy() {
  const [status, setStatus] = useState("");
  const snippet = '<script src="https://easibie.com/widget.js" data-product-id="YOUR_PRODUCT_ID" async></script>';
  async function copy() {
    try { await navigator.clipboard.writeText(snippet); setStatus("Sample snippet copied — replace YOUR_PRODUCT_ID before using."); }
    catch { setStatus("Copy unavailable here. Select the sample code above to copy it."); }
  }
  return <div className="space-y-3">
    <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-foreground p-4 text-xs text-surface">{snippet}</pre>
    <button type="button" onClick={copy} className="rounded-lg bg-demo-blue px-4 py-2 text-xs text-primary-foreground">Copy sample snippet</button>
    <p role="status" className="m-0 text-xs text-muted-foreground">{status || "Example code · Use your dashboard for a real product snippet"}</p>
  </div>;
}

export function DemoCategoryPicker({ furniture = false }: { furniture?: boolean }) {
  const options = furniture ? ["Living room", "Bedroom", "Office"] : ["Eyewear", "Jewellery", "Watches & Bags", "Cosmetics"];
  const [selected, setSelected] = useState(options[0] ?? "Eyewear");
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-2">{options.map((option) => <button type="button" key={option} aria-pressed={selected === option} onClick={() => setSelected(option)} className={`rounded-lg border border-border px-3 py-2 text-xs ${selected === option ? "bg-demo-blue text-primary-foreground" : "bg-surface text-foreground"}`}>{option}</button>)}</div>
    <motion.div key={selected} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg bg-demo-wash p-3 text-xs text-foreground" role="status">{selected} selected · {furniture ? "Room placement sample" : "Category preview"}</motion.div>
  </div>;
}