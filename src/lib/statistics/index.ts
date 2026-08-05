/**
 * Statistics maths: bucketing (`buckets.ts`) and aggregation (`aggregate.ts`).
 * Pure functions only — no DB access, no React, no formatting.
 *
 * Transfers are excluded from every statistic; see `aggregate.ts`.
 */

export {
  aggregationMethodForRange,
  bucketKey,
  bucketStarts,
  chartBucketStarts,
  chartRange,
  chartTicks,
  countBuckets,
  countDays,
  diffInDays,
  endOfBucket,
  nextBucketStart,
  truncateToBucket,
  type AggregationMethod,
  type ChartRange,
  type TickFormat,
} from "./buckets";

export {
  aggregateByCategory,
  aggregateByTag,
  balanceComparison,
  bucketTotals,
  computeAverage,
  computeMedian,
  excludeTransfers,
  localDateOf,
  OTHER_BUCKET,
  safeRatio,
  summariseForPeriod,
  topNWithOther,
  toPieSlices,
  type BalancePoint,
  type BucketTotal,
  type CategoryTotal,
  type PeriodSummary,
  type PieSlice,
  type TagTotal,
  type WeightedItem,
} from "./aggregate";
