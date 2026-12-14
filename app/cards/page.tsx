import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = { title: "My Cards | Melton Quest" };

export default function Page() {
  return <ComingSoon title="My Cards" />;
}
