import { ref, watch } from "vue";

export function formatCurrency(value, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function useAutoCommaCurrency(initialValue = "") {
  const rawValue = ref(initialValue);
  const formattedValue = ref("");

  // Format number with commas (and preserve decimals)
  const format = (value) => {
    const cleaned = value.replace(/[^0-9.]/g, "");
    const [intPart, decimalPart] = cleaned.split(".");
    const formattedInt = Number(intPart || 0).toLocaleString();
    return decimalPart !== undefined
      ? `${formattedInt}.${decimalPart}`
      : formattedInt;
  };

  // On user input
  const onInput = (event) => {
    const raw = event.target.value.replace(/[^0-9.]/g, "");
    formattedValue.value = format(raw);
    rawValue.value = raw;
  };

  // Prevent invalid characters
  const onKeyDown = (event) => {
    const allowedKeys = [
      "Backspace",
      "Delete",
      "ArrowLeft",
      "ArrowRight",
      "Tab",
    ];
    const isValid =
      /[0-9]/.test(event.key) ||
      allowedKeys.includes(event.key) ||
      (event.key === "." && !formattedValue.value.includes("."));

    if (!isValid) {
      event.preventDefault();
    }
  };

  // Sync if rawValue changes externally
  watch(
    rawValue,
    (newVal) => {
      if (newVal !== undefined && newVal !== null) {
        formattedValue.value = format(String(newVal));
      }
    },
    { immediate: true }
  );

  return {
    rawValue,
    formattedValue,
    onInput,
    onKeyDown,
  };
}
