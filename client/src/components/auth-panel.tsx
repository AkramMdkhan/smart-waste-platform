import { GlassWater, Leaf, Newspaper, Package, Recycle } from "lucide-react";

const items = [
  { Icon: Leaf, label: "Organic", position: "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2" },
  { Icon: GlassWater, label: "Glass", position: "top-1/2 right-0 translate-x-1/2 -translate-y-1/2" },
  { Icon: Newspaper, label: "Paper", position: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2" },
  { Icon: Package, label: "Plastic", position: "top-1/2 left-0 -translate-x-1/2 -translate-y-1/2" },
];

export function AuthPanel() {
  return (
    <div className="hidden flex-col items-center justify-center bg-gradient-to-br from-emerald-900 to-emerald-950 p-12 text-center text-white lg:flex">
      <div className="relative my-6 size-64">
        {/* Soft pulsing glow */}
        <div className="absolute inset-10 animate-pulse rounded-full bg-emerald-400/20 blur-2xl motion-reduce:animate-none" />

        {/* Centre recycle symbol */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-28 items-center justify-center rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/30">
            <Recycle className="size-14 animate-[spin_8s_linear_infinite] motion-reduce:animate-none" />
          </span>
        </div>

        {/* Orbit: the ring turns, each item turns backwards to stay upright */}
        <div className="absolute inset-0 animate-[spin_20s_linear_infinite] rounded-full border border-dashed border-emerald-400/40 motion-reduce:animate-none">
          {items.map(({ Icon, label, position }) => (
            <div key={label} className={`absolute ${position}`}>
              <div
                title={label}
                className="flex size-14 animate-[spin_20s_linear_infinite_reverse] items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-900 shadow-md motion-reduce:animate-none"
              >
                <Icon className="size-6 text-emerald-300" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <h2 className="mt-10 text-3xl font-bold leading-tight">
        Cleaner homes, greener city.
      </h2>
      <p className="mt-3 max-w-sm text-emerald-100/80">
        Request a pickup, track every step and see your waste get recycled.
      </p>
    </div>
  );
}