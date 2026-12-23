import type { ReactNode } from "react";
import { Info, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { cx } from "../../../internal/cx";
import "./Banner.css";

export type BannerTone = "info" | "success" | "pending" | "danger";
const ICONS = { info: Info, success: CheckCircle2, pending: Clock, danger: AlertTriangle } as const;

export interface BannerProps {
  /** Figma: tone. danger is announced at once (role=alert); the others politely (role=status). */
  tone: BannerTone;
  /** State in 2–4 words: "You're offline". */
  title: string;
  /** What still works or what to do. */
  children?: ReactNode;
  /** Optional action, usually a ghost Button. */
  action?: ReactNode;
  className?: string;
}

/** Feedback/Banner. A message about the whole screen that stays until the situation changes. Not for one field (Inline message) or brief confirmations (Toast). */
export function Banner({ tone, title, children, action, className }: BannerProps) {
  const Icon = ICONS[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cx("sm-banner", `sm-banner--${tone}`, className)}>
      <Icon className="sm-banner__icon" aria-hidden="true" strokeWidth={1.5} />
      <div className="sm-banner__text">
        <p className="sm-banner__title">{title}</p>
        {children && <div className="sm-banner__body">{children}</div>}
      </div>
      {action && <div className="sm-banner__action">{action}</div>}
    </div>
  );
}
