import { STATUS_BADGE_STYLES } from "../../utils/format";

export default function StatusBadge({ status }) {
  const styleClass =
    STATUS_BADGE_STYLES[status] || "border-beige-200 bg-beige-50 text-charcoal";
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-semibold ${styleClass}`}
    >
      {status}
    </span>
  );
}
