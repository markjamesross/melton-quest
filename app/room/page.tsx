import type { Metadata } from "next";
import RoomGame from "@/components/room/RoomGame";
import data from "@/content/puzzles.json";
import type { PuzzlesFile } from "@/lib/types/puzzles";

export const metadata: Metadata = { title: "Escape Room | Melton Quest" };

export default function Page() {
  return <RoomGame data={data as PuzzlesFile} />;
}
