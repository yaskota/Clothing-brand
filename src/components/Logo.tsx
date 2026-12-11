import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="just a — home" className={`flex items-center gap-0.5 font-display text-[26px] font-bold tracking-[-0.03em] ${className}`}>
      just a
      <span className="mt-3 inline-block h-2.5 w-2.5 rounded-full bg-gradient-to-br from-pink-400 to-violet-500" />
    </Link>
  );
}
