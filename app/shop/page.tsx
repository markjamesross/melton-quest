import type { Metadata } from "next";
import ShopGame from "@/components/shop/ShopGame";

export const metadata: Metadata = { title: "Phish Pie Shop | Melton Quest" };

export default function Page() {
  return <ShopGame />;
}
