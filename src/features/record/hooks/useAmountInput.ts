import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  applyAutoDecimalShift,
  applyGroupSeparators,
  evaluateExpression,
  formatAmount,
  parseAmount,
  sanitizeAmountInput,
  type FormatSettings,
} from "@/lib/format";
import { usePreferences, useFormatSettings } from "@/store/preferences";

const OPERATORS = "+-*/%";
const AUTO_SOLVE_DELAY = 2000;

export type AmountInput = {
  /** What the field shows: digits, separators and pending operators. */
  text: string;
  /** The magnitude the record will store. The sign comes from the category. */
  value: number;
  /** The decimal key is dead once the operand being typed already has one. */
  decimalUsed: boolean;
  setText: (raw: string) => void;
  pressKey: (char: string) => void;
  backspace: () => void;
  clear: () => void;
  toggleSign: () => void;
  /** Collapses an expression to its result. */
  submit: () => void;
  /** Re-seeds the field once the record being edited has loaded. */
  reset: (value: number | null) => void;
};

const isOperator = (char: string) => char.length === 1 && OPERATORS.includes(char);

const endsWithOperator = (text: string) =>
  text.length > 0 && isOperator(text[text.length - 1]);

const hasOperator = (text: string) =>
  text.length > 1 && [...text.slice(1)].some(isOperator);

/**
 * The whole text transform, in the order the reference's formatters run: strip
 * anything that is not a digit, an operator or a separator, fill the fraction
 * from the right when cash-register entry is on, then regroup the integer part.
 * Returns null when the result would be malformed, meaning "keep what we had".
 */
function runPipeline(
  raw: string,
  settings: FormatSettings,
  autoShift: boolean,
  currencyCode?: string,
): string | null {
  const sanitized = sanitizeAmountInput(raw, settings);
  const shifted = autoShift
    ? applyAutoDecimalShift(sanitized, settings, { currencyCode })
    : sanitized;
  return applyGroupSeparators(shifted, settings);
}

/**
 * The amount field's engine, shared by the in-app keypad and the plain text
 * field so both behave identically.
 *
 * An expression left untouched for two seconds solves itself, exactly as the
 * reference does — the user never has to press equals.
 */
export function useAmountInput(currencyCode?: string | null): AmountInput {
  const settings = useFormatSettings();
  const {
    autoDecimalShift: autoShift,
    overwriteDotWithComma,
    overwriteCommaWithDot,
  } = usePreferences();
  const code = currencyCode ?? undefined;
  const [text, setTextState] = useState("");

  const apply = useCallback(
    (raw: string) => {
      // The separator-swap preferences act on the characters as they arrive,
      // before anything is sanitized — a dot typed on a comma locale becomes a
      // comma, and vice versa. The two are mutually exclusive by construction.
      let typed = raw;
      if (overwriteDotWithComma) typed = typed.split(".").join(",");
      else if (overwriteCommaWithDot) typed = typed.split(",").join(".");

      const next = runPipeline(typed, settings, autoShift, code);
      if (next !== null) setTextState(next);
    },
    [settings, autoShift, code, overwriteDotWithComma, overwriteCommaWithDot],
  );

  const solve = useCallback(
    (source: string) => {
      const result = evaluateExpression(source, settings, { currencyCode: code });
      if (result === null) return;
      setTextState(formatAmount(Math.abs(result), settings, { currencyCode: code }));
    },
    [settings, code],
  );

  // Auto-solve: the reference waits two seconds of stillness, then collapses
  // the expression in place.
  const solveRef = useRef(solve);
  // Kept current after the commit, not during render: the timer below only
  // reads it two seconds later, long after the ref has caught up.
  useEffect(() => {
    solveRef.current = solve;
  });
  useEffect(() => {
    if (!hasOperator(text) || endsWithOperator(text)) return;
    const timer = setTimeout(() => solveRef.current(text), AUTO_SOLVE_DELAY);
    return () => clearTimeout(timer);
  }, [text]);

  const pressKey = useCallback(
    (char: string) => {
      // Two operators in a row replace one another rather than stacking.
      const base =
        isOperator(char) && endsWithOperator(text) ? text.slice(0, -1) : text;
      apply(base + char);
    },
    [apply, text],
  );

  const backspace = useCallback(() => {
    if (text.length === 0) return;
    apply(text.slice(0, -1));
  }, [apply, text]);

  const toggleSign = useCallback(() => {
    setTextState((current) =>
      current.startsWith("-") ? current.slice(1) : `-${current}`,
    );
  }, []);

  const reset = useCallback(
    (value: number | null) => {
      setTextState(
        value === null || value === 0
          ? ""
          : formatAmount(Math.abs(value), settings, { currencyCode: code }),
      );
    },
    [settings, code],
  );

  const value = useMemo(() => {
    const parsed = parseAmount(text, settings, { currencyCode: code });
    return parsed === null ? 0 : Math.abs(parsed);
  }, [text, settings, code]);

  const decimalUsed = useMemo(() => {
    const operand = text.split(new RegExp(`[${OPERATORS.replace("-", "\\-")}]`)).pop();
    return (operand ?? "").includes(settings.decimalSeparator);
  }, [text, settings.decimalSeparator]);

  return {
    text,
    value,
    decimalUsed,
    setText: apply,
    pressKey,
    backspace,
    clear: () => setTextState(""),
    toggleSign,
    submit: () => solve(text),
    reset,
  };
}
