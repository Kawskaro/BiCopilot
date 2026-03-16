import { DashboardShell } from "@/components/DashboardShell";
import sampleSummary from "@/data/credit-card-summary.json";
import { cleanCardMovements } from "@/lib/credit-card-cleaning";

export default function HomePage() {
  const records = cleanCardMovements(sampleSummary);

  return <DashboardShell records={records} />;
}
