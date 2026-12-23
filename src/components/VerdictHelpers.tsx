import { useState } from "react";
import { CheckCircle2, AlertTriangle, XCircle, HelpCircle, ImageOff } from "lucide-react";
import type { VerdictType } from "../types";

export function getVerdictStyle(verdict: VerdictType) {
  switch (verdict) {
    case "TRUE":
      return {
        text: "text-emerald-400",
        bg: "bg-emerald-500/12",
        border: "border-emerald-500/35",
        hex: "#10B981",
        Icon: CheckCircle2,
        label: "TRUE",
        desc: "Available evidence supports the claim.",
      };
    case "MISLEADING":
      return {
        text: "text-amber-400",
        bg: "bg-amber-500/12",
        border: "border-amber-500/35",
        hex: "#F59E0B",
        Icon: AlertTriangle,
        label: "MISLEADING",
        desc: "Image may be authentic, but caption, date, location, or context is incorrect.",
      };
    case "FALSE":
      return {
        text: "text-rose-400",
        bg: "bg-rose-500/12",
        border: "border-rose-500/35",
        hex: "#EF4444",
        Icon: XCircle,
        label: "FALSE",
        desc: "Reliable evidence contradicts the main claim.",
      };
    default:
      return {
        text: "text-slate-300",
        bg: "bg-slate-500/15",
        border: "border-slate-500/35",
        hex: "#94A3B8",
        Icon: HelpCircle,
        label: "INSUFFICIENT EVIDENCE",
        desc: "Available information is not enough to reach a reliable conclusion.",
      };
  }
}

export function VerdictInline({ verdict, className = "" }: { verdict: VerdictType; className?: string }) {
  const { Icon, text, label } = getVerdictStyle(verdict);
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold tracking-wide text-xs whitespace-nowrap ${text} ${className}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

export function SafeImage({
  src,
  alt,
  className = "w-full h-full object-cover",
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex flex-col items-center justify-center bg-slate-900/90 text-slate-500 gap-2 ${className}`}>
        <ImageOff className="w-6 h-6 opacity-60" />
        <span className="text-xs px-3 text-center">No preview image attached</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function CheckStatusText({ status }: { status: "Consistent" | "Discrepancy Found" | "Unverified" }) {
  if (status === "Consistent") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Consistent
      </span>
    );
  }
  if (status === "Discrepancy Found") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
        <AlertTriangle className="w-3.5 h-3.5" />
        Discrepancy Found
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
      <HelpCircle className="w-3.5 h-3.5" />
      Unverified
    </span>
  );
}
