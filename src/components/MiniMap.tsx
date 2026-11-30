"use client";

import dynamic from "next/dynamic";

const Inner = dynamic(() => import("./MiniMapInner"), { ssr: false, loading: () => <div className="h-full animate-pulse bg-gray-200" /> });

export function MiniMap(props: { lat: number; lng: number; name: string }) {
  return <Inner {...props} />;
}
