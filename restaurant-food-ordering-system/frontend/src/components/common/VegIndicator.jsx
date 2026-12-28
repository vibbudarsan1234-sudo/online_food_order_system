export default function VegIndicator({ isVeg, showLabel = true }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium text-slateink"
      title={isVeg ? "Vegetarian" : "Non-Vegetarian"}
    >
      <span
        aria-hidden="true"
        className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-sm border ${
          isVeg ? "border-emerald-700" : "border-red-700"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isVeg ? "bg-emerald-700" : "bg-red-700"
          }`}
        />
      </span>
      {showLabel && <span>{isVeg ? "Veg" : "Non-Veg"}</span>}
    </span>
  );
}
