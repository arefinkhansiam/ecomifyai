import { createFileRoute, Navigate, useParams } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/dashboard/products/$id/calibrate")({
  component: CalibrateRedirect,
});

function CalibrateRedirect() {
  const { id } = useParams({ from: "/_authenticated/dashboard/products/$id/calibrate" });
  return <Navigate to="/dashboard/products/$id/customize" params={{ id }} replace />;
}
