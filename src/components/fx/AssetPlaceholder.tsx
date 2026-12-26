"use client";

export function AssetPlaceholder({
  label,
  hint,
  className = "",
}: {
  label: string;
  hint: string;
  className?: string;
}) {
  return (
    <div className={`fx-placeholder ${className}`.trim()} role="img" aria-label={label}>
      <p className="fx-placeholder-label">{label}</p>
      <p className="fx-placeholder-hint">{hint}</p>
    </div>
  );
}
