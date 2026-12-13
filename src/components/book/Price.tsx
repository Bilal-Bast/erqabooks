import { formatPrice, cn } from "@/lib/format";

export function Price({
  priceCents,
  salePriceCents,
  className,
  large = false,
}: {
  priceCents: number;
  salePriceCents: number | null;
  className?: string;
  large?: boolean;
}) {
  const onSale = salePriceCents != null && salePriceCents < priceCents;
  return (
    <span className={cn("inline-flex items-baseline gap-2", className)} dir="ltr">
      <span className={cn("font-semibold text-burgundy-700", large ? "text-3xl" : "text-base")}>
        {formatPrice(onSale ? salePriceCents! : priceCents)}
      </span>
      {onSale && (
        <span className={cn("text-ink/45 line-through", large ? "text-lg" : "text-xs")}>
          {formatPrice(priceCents)}
        </span>
      )}
    </span>
  );
}
