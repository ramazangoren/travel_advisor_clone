import Image from "next/image";
import type { PlaceType } from "@/lib/types";

const TINT: Record<PlaceType, string> = { restaurants: "#fde7d9", hotels: "#dbeafe", attractions: "#dcfce7" };
const ICON: Record<PlaceType, string> = { restaurants: "🍽️", hotels: "🛏️", attractions: "📍" };

export function PlaceImage({ src, name, type, sizes, priority }: { src: string | null; name: string; type: PlaceType; sizes: string; priority?: boolean }) {
  if (src) return <Image src={src} alt={name} fill sizes={sizes} priority={priority} className="object-cover" />;
  return (
    <div className="absolute inset-0 flex items-center justify-center text-3xl" style={{ background: TINT[type] }} aria-hidden>
      {ICON[type]}
    </div>
  );
}
