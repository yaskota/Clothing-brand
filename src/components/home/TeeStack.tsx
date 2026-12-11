import { GarmentPreview } from "../Garment";
import type { ClientPrint } from "@/store/cart";
import type { Fit } from "@/lib/garments";

type Tee = { fit: Fit; color: string; print?: ClientPrint | null; label?: string };

/** Three swinging tees layered like a shop window: back-left, back-right, front-center. */
export function TeeStack({ tees, caption }: { tees: [Tee, Tee, Tee]; caption?: string }) {
  const [a, b, c] = tees;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[320px] sm:max-w-[620px]" aria-hidden>
      <div className="absolute left-[2%] top-[14%] w-[42%] opacity-80"><div className="floaty" style={{ animationDelay: "-2s" }}><div className="p3d"><div className="swing" style={{ animationDelay: "-3s" }}><GarmentPreview fit={a.fit} colorHex={a.color} print={a.print} /></div></div></div></div>
      <div className="absolute right-[2%] top-[8%] w-[42%] opacity-80"><div className="floaty" style={{ animationDelay: "-4s" }}><div className="p3d"><div className="swing" style={{ animationDelay: "-1s" }}><GarmentPreview fit={b.fit} colorHex={b.color} print={b.print} /></div></div></div></div>
      <div className="absolute left-1/2 top-[22%] w-[58%] -translate-x-1/2"><div className="floaty"><div className="p3d"><div className="swing"><GarmentPreview fit={c.fit} colorHex={c.color} print={c.print} label={c.label} /></div></div></div>
        <div className="mx-auto mt-3 h-6 w-3/5 rounded-[50%] bg-[radial-gradient(rgba(0,0,0,.6),transparent_70%)]" />
      </div>
      {caption && <span className="glass absolute bottom-[6%] right-[4%] rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider">{caption}</span>}
    </div>
  );
}
