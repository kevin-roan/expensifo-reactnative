import { useCallback, useState } from "react";
import { router } from "expo-router";

import { addCustomCurrency, DuplicateCurrencyError } from "@/db/repositories/currencies";

/**
 * The custom-currency form: a code, a name and an optional symbol. The currency
 * is enabled at a ratio of 1 — its real rate is set afterwards on the rate
 * screen, exactly as the reference does.
 */
export function useCustomCurrencyScreen() {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const changeCode = useCallback((next: string) => {
    setCode(next.toUpperCase());
    setCodeError(null);
  }, []);

  const changeName = useCallback((next: string) => {
    setName(next);
    setNameError(null);
  }, []);

  const submit = useCallback(async () => {
    const trimmedCode = code.trim().toUpperCase();
    const trimmedName = name.trim();

    if (!trimmedCode) {
      setCodeError("Enter a currency code.");
      return;
    }
    if (!trimmedName) {
      setNameError("Enter a currency name.");
      return;
    }

    try {
      await addCustomCurrency({
        code: trimmedCode,
        name: trimmedName,
        symbol: symbol.trim() || trimmedCode,
      });
      router.back();
    } catch (cause) {
      setCodeError(
        cause instanceof DuplicateCurrencyError
          ? `${trimmedCode} already exists. Pick another code.`
          : "The currency could not be saved.",
      );
    }
  }, [code, name, symbol]);

  return {
    code,
    name,
    symbol,
    codeError,
    nameError,
    changeCode,
    changeName,
    setSymbol,
    submit,
  };
}
