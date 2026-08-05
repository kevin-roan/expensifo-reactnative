import { StatisticsScreen, useStatisticsPeriod } from "@/features/statistics";

export default function StatisticsRoute() {
  const { from, to, title } = useStatisticsPeriod();

  return <StatisticsScreen from={from} to={to} title={title} />;
}
