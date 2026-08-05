import { DrillDownScreen, useDrillDownParams } from "@/features/statistics";

export default function StatisticsBalanceRoute() {
  return <DrillDownScreen {...useDrillDownParams("balance")} />;
}
