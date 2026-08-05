import { DrillDownScreen, useDrillDownParams } from "@/features/statistics";

export default function StatisticsDrillDownRoute() {
  return <DrillDownScreen {...useDrillDownParams("records")} />;
}
