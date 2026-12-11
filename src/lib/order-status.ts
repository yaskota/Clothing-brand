export const STATUS_LABEL = {
  pending: "Awaiting payment",
  paid: "Paid — getting ready",
  printing: "Printing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
} as const;

export const STATUS_STYLE: Record<keyof typeof STATUS_LABEL, string> = {
  pending: "bg-amber-200 text-ink",
  paid: "bg-green-200 text-ink",
  printing: "bg-blue-200 text-ink",
  shipped: "bg-violet-200 text-ink",
  delivered: "bg-white/80 text-ink",
  cancelled: "bg-red-200 text-ink",
};
