import type { Metadata } from "next";
import CheckMessage from "@/components/check/CheckMessage";

export const metadata: Metadata = { title: "Check my message | Melton Quest" };

export default function Page() {
  return <CheckMessage />;
}
