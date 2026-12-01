"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleCheck, FlaskConical } from "lucide-react";

import { useAuthStore } from "@/stores/useAuthStore";
import { Card } from "@/components/ui/brand";
import {
  fetchMyLabOrders,
  type LabOrder,
} from "@/features/patient/lib/api/patientLabOrders";

import { LabResultUploadButton } from "./LabResultUploadButton";

/**
 * "Section B" of the care-plan column: lab / diagnostic orders the patient still
 * has something to do about — upload a result, or wait on a review.
 *
 * Real end to end: the order is written by the ordering physician, the list is
 * `GET /v1/patients/me/lab-orders`, and "Upload result" runs the presign → PUT →
 * confirm flow against the private bucket. Completed orders drop off; if nothing
 * is outstanding the section renders nothing so the card stays tight.
 *
 * `variant="card"` (overhaul Phase 5) renders the same list as Home's own
 * "Active care" card; `inline` is the section inside the Health care-plan card.
 * Same query, same rows; only the frame differs.
 */
export function PendingLabOrders({
  variant = "inline",
}: {
  variant?: "inline" | "card";
} = {}) {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);

  const { data } = useQuery({
    queryKey: ["patient-lab-orders", idToken],
    queryFn: () => fetchMyLabOrders(idToken ?? ""),
    enabled: !!idToken,
    staleTime: 1000 * 60 * 2,
    retry: false,
    throwOnError: false,
  });

  const outstanding = (data ?? [])
    .filter((o) => o.status !== "completed")
    .slice(0, 3);

  if (outstanding.length === 0) return null;

  const list = (
    <ul className="flex flex-col divide-y divide-(--border-subtle)">
      {outstanding.map((order) => (
        <LabOrderRow key={order.labOrderId} order={order} />
      ))}
    </ul>
  );

  if (variant === "card") {
    return (
      <Card
        data-slot="patient-home-lab-orders"
        data-variant="card"
        className="flex flex-col gap-1 p-4 sm:p-5"
      >
        <section aria-labelledby="patient-home-active-care-heading">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-(--radius-widget) bg-(--surface-accent-soft) text-(--status-available-fg)">
              <FlaskConical className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2
                id="patient-home-active-care-heading"
                className="text-[18px] font-bold tracking-[-0.01em] text-(--text-heading)"
              >
                Active care
              </h2>
              <p className="text-[15px] text-(--text-muted)">
                Pending lab orders from your doctor
              </p>
            </div>
          </div>
          {list}
        </section>
      </Card>
    );
  }

  return (
    <div
      data-slot="patient-home-lab-orders"
      className="flex flex-col gap-1 border-t border-(--border-subtle) pt-3"
    >
      <h3 className="flex items-center gap-1.5 text-[15px] font-semibold text-(--text-heading)">
        <FlaskConical className="size-4 text-(--status-available-fg)" aria-hidden />
        Pending lab orders
      </h3>
      {list}
    </div>
  );
}

function LabOrderRow({ order }: { order: LabOrder }) {
  return (
    <li className="flex flex-col gap-2 py-3 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-[16px] font-semibold text-(--text-heading)">
          {order.testName}
        </p>
        <p className="mt-0.5 text-[14px] tabular-nums text-(--text-muted)">
          Ordered {formatDate(order.orderedAt)}
        </p>
      </div>

      {order.status === "under_review" ? (
        <p className="flex items-center gap-1.5 text-[15px] font-semibold text-(--status-available-fg) sm:shrink-0">
          <CircleCheck className="size-4 shrink-0" aria-hidden />
          Result uploaded · under review
        </p>
      ) : (
        <div className="shrink-0">
          <LabResultUploadButton order={order} />
        </div>
      )}
    </li>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "recently";
  return d.toLocaleDateString(undefined, { dateStyle: "medium" });
}
