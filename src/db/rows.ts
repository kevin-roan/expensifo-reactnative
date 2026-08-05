/**
 * Raw row shapes, mirroring the columns in `schema.ts` exactly.
 * Repositories are the only place these appear — everything above them works
 * with the domain models in `src/models`.
 */

export type CategoryRow = {
  name: string;
  color: string | null;
  icon: string | null;
  icon_emoji: string | null;
  category_type: number;
  last_used: number | null;
  record_count: number;
  is_archived: number;
  sort_order: number;
};

export type RecordRow = {
  id: number;
  datetime: number;
  timezone: string | null;
  value: number;
  title: string | null;
  description: string | null;
  category_name: string | null;
  category_type: number | null;
  recurrence_id: string | null;
  wallet_id: number | null;
  transfer_wallet_id: number | null;
  transfer_value: number | null;
  profile_id: number | null;
};

export type WalletRow = {
  id: number;
  name: string;
  color: string | null;
  icon: string | null;
  icon_emoji: string | null;
  initial_amount: number;
  is_archived: number;
  is_default: number;
  is_predefined: number;
  sort_order: number;
  currency: string | null;
  profile_id: number | null;
};

export type ProfileRow = {
  id: number;
  name: string;
  is_default: number;
  color: string | null;
};

export type RecordTagRow = {
  record_id: number;
  tag_name: string;
};

export type RecurrentPatternRow = {
  id: string;
  datetime: number;
  timezone: string | null;
  value: number;
  title: string | null;
  description: string | null;
  category_name: string | null;
  category_type: number | null;
  last_update: number | null;
  recurrent_period: number | null;
  recurrence_id: string | null;
  date_str: string | null;
  tags: string | null;
  end_date: number | null;
  wallet_id: number | null;
  transfer_wallet_id: number | null;
  transfer_value: number | null;
  profile_id: number | null;
  custom_interval_value: number | null;
  custom_interval_unit: number | null;
};

export type PreferenceRow = {
  key: string;
  value: string;
};

export type CustomCurrencyRow = {
  code: string;
  name: string;
  symbol: string;
  decimal_digits: number;
};

export type CurrencyRateRow = {
  code: string;
  rate: number;
  updated_at: number | null;
};

export type EnabledCurrencyRow = {
  code: string;
  sort_order: number;
};
