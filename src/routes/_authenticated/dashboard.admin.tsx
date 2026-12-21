import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { getAdminOperationsOverview, retryProcessingJob } from "@/lib/admin.functions";
import { ShieldAlert, Activity, Cpu, RefreshCw, CheckCircle2, XCircle, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/admin")({
  component: AdminOperationsPage,
});

function AdminOperationsPage() {
  const fetchOverview = useServerFn(getAdminOperationsOverview);
  const retryJob = useServerFn(retryProcessingJob);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Awaited<ReturnType<typeof getAdminOperationsOverview>> | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchOverview();
      setData(res);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to load admin overview");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardShell title="Operations & System Health">
      {loading ? (
        <div className="rounded-2xl bg-white border border-[#E8EBF0] p-12 text-center text-sm text-[#595959]">
          <Loader2 className="animate-spin mx-auto mb-2 text-[#155EEF]" size={22} />
          Loading operations telemetry…
        </div>
      ) : !data?.authorized ? (
        <div className="rounded-2xl bg-white border border-[#E8EBF0] p-8 max-w-xl">
          <div className="flex items-center gap-2.5 text-[#111111] font-semibold text-base">
            <ShieldAlert className="text-amber-600" size={20} />
            Admin Operations Restricted
          </div>
          <p className="mt-2 text-sm text-[#595959] leading-relaxed">
            {data?.reason || "You do not have operator privileges for this workspace."}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* System Health Matrix */}
          <div className="rounded-2xl bg-white border border-[#E8EBF0] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[#111111] flex items-center gap-2 m-0">
                <Activity size={17} className="text-[#155EEF]" /> Service & Integration Readiness
              </h2>
              <button
                type="button"
                onClick={load}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8EBF0] px-3 py-1.5 text-xs font-medium text-[#111111] hover:bg-[#F6F7F9]"
              >
                <RefreshCw size={12} /> Refresh
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {Object.entries(data.systemHealth).map(([k, ok]) => (
                <div key={k} className="rounded-xl border border-[#E8EBF0] p-3.5 bg-[#F6F7F9]/60">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#595959] capitalize">
                      {k.replace(/Configured$/, "").replace(/([A-Z])/g, " $1")}
                    </span>
                    {ok ? <CheckCircle2 size={15} className="text-emerald-600" /> : <XCircle size={15} className="text-amber-600" />}
                  </div>
                  <div className="mt-1.5 text-xs font-semibold text-[#111111]">
                    {ok ? "Configured" : "Not configured"}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* KPI Counters */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: "Total Products", value: data.counts.totalProducts },
              { label: "Active Jobs", value: data.counts.activeJobs },
              { label: "Failed Jobs", value: data.counts.failedJobs },
              { label: "Paid Subscriptions", value: data.counts.paidSubscriptions },
              { label: "Recent AR Events", value: data.counts.recentEvents },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl bg-white border border-[#E8EBF0] p-5">
                <div className="text-xs text-[#595959]">{item.label}</div>
                <div className="mt-1 text-2xl font-bold text-[#111111]">{item.value}</div>
              </div>
            ))}
          </div>

          {/* Job Queue Table */}
          <div className="rounded-2xl bg-white border border-[#E8EBF0] p-6 overflow-x-auto">
            <h2 className="text-base font-semibold text-[#111111] flex items-center gap-2 m-0 mb-4">
              <Cpu size={17} className="text-[#155EEF]" /> Processing Job Queue (Latest 50)
            </h2>
            {data.jobs.length === 0 ? (
              <p className="text-sm text-[#595959]">No processing jobs recorded yet.</p>
            ) : (
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#E8EBF0] text-[#595959] uppercase tracking-wider text-[11px]">
                    <th className="py-2 pr-3">Job</th>
                    <th className="py-2 pr-3">Type</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Attempts</th>
                    <th className="py-2 pr-3">Error</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EBF0]">
                  {data.jobs.map((job: any) => (
                    <tr key={job.id}>
                      <td className="py-2.5 pr-3 font-mono text-[#111111]">{String(job.id).slice(0, 8)}…</td>
                      <td className="py-2.5 pr-3 text-[#111111]">{job.job_type}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 font-semibold ${
                            job.status === "failed"
                              ? "bg-red-50 text-red-700"
                              : job.status === "published" || job.status === "approved"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-blue-50 text-[#155EEF]"
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-[#595959]">{job.attempts ?? 0}</td>
                      <td className="py-2.5 pr-3 text-red-600 max-w-[260px] truncate">{job.error_message || "—"}</td>
                      <td className="py-2.5 text-right">
                        {job.status === "failed" && (
                          <button
                            type="button"
                            disabled={retryingId === job.id}
                            onClick={async () => {
                              setRetryingId(job.id);
                              try {
                                await retryJob({ data: { jobId: job.id } });
                                toast.success("Job re-queued");
                                load();
                              } catch (err) {
                                toast.error(err instanceof Error ? err.message : "Retry failed");
                              } finally {
                                setRetryingId(null);
                              }
                            }}
                            className="rounded border border-[#E8EBF0] px-2.5 py-1 text-[11px] font-medium text-[#111111] hover:bg-[#F6F7F9]"
                          >
                            {retryingId === job.id ? "Retrying…" : "Retry"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
