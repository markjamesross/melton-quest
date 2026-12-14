import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Pie Trail | Melton Quest" };

export default function Page() {
  return <ComingSoon title="Pie Trail" />;
}
