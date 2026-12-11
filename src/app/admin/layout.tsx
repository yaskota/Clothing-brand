import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };

const NAV = [
  ["/admin", "Dashboard"],
  ["/admin/products", "Products"],
  ["/admin/designs", "Designs"],
  ["/admin/orders", "Orders"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await requireAdmin())) redirect("/login?next=/admin");
  return (
    <div className="relative mx-auto flex max-w-[1400px] flex-wrap gap-5 px-3 pb-20 pt-5 sm:px-6">
      <aside className="glass h-fit min-w-0 flex-[1_1_200px] rounded-3xl p-4 md:sticky md:top-28 md:max-w-[240px]">
        <p className="px-2 text-xs font-bold tracking-[.16em] text-pink">ADMIN</p>
        <nav className="mt-3 flex flex-wrap gap-1 md:flex-col">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-white/10">{label}</Link>
          ))}
          <Link href="/" className="rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-white/10">View store →</Link>
        </nav>
      </aside>
      <div className="min-w-0 flex-[999_1_600px]">{children}</div>
    </div>
  );
}
