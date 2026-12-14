import type { Metadata } from "next";
import { SharedCallSheetView } from "@/components/SharedCallSheetView";

export const metadata: Metadata = {
  title: "Shared Call Sheet — CALLSHEET.",
  description:
    "Read-only daily film production call sheet schedule.",
};

export default function SheetPage() {
  return <SharedCallSheetView />;
}
