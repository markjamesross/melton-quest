import type { Metadata } from "next";
import ShopGame from "@/components/shop/ShopGame";

export const metadata: Metadata = { title: "The Pie Shop: Spot the Scam | Melton Quest" };

export default function Page() {
  return <ShopGame />;
}
