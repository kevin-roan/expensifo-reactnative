import { Alert } from "react-native";

/** A yes/no dialog as a promise, so flows read top to bottom. */
export function confirm(
  title: string,
  message: string,
  confirmLabel = "Yes",
): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: "No", style: "cancel", onPress: () => resolve(false) },
      { text: confirmLabel, onPress: () => resolve(true) },
    ]);
  });
}

/** A single-button notice — used to explain a refused action. */
export function notify(title: string, message: string): void {
  Alert.alert(title, message, [{ text: "OK" }]);
}
