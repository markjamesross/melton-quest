import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Escape Room | Melton Quest" };

export default function Page() {
  return <ComingSoon title="Escape Room" />;
}
