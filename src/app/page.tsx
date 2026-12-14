import type { Metadata } from "next";
import { CallSheetBuilder } from "@/components/CallSheetBuilder";

export const metadata: Metadata = {
  title: "Create a Call Sheet — CALLSHEET.",
  description:
    "Create and manage daily film production schedules, scene breakdowns, and cast call times.",
};

export default function HomePage() {
  return <CallSheetBuilder />;
}
