"use client";

import dynamic from "next/dynamic";

export const LiquidHeroLoader = dynamic(
  () => import("./LiquidHeroCanvas").then((m) => m.LiquidHeroCanvas),
  { ssr: false }
);
