"use client";
import { useEffect } from "react";

export type ValidityText = Record<"required" | "short" | "long" | "pattern" | "type" | "min" | "max" | "step", string>;

/** The browser's own "fill in this field" notes follow the browser's language; these follow the language chosen in the application. */
export function Validity({ text }: { text: ValidityText }) {
  useEffect(() => {
    const note = (el: HTMLInputElement) => {
      const v = el.validity;
      if (v.customError) return "";
      if (v.valueMissing) return text.required;
      if (v.tooShort) return text.short.replace("{n}", String(el.minLength));
      if (v.tooLong) return text.long.replace("{n}", String(el.maxLength));
      if (v.patternMismatch) return el.title || text.pattern;
      if (v.typeMismatch) return text.type;
      if (v.rangeUnderflow) return text.min.replace("{n}", el.min);
      if (v.rangeOverflow) return text.max.replace("{n}", el.max);
      if (v.stepMismatch) return text.step;
      return "";
    };
    const invalid = (event: Event) => {
      const el = event.target as HTMLInputElement;
      if (!el.setCustomValidity) return;
      const message = note(el);
      if (message) el.setCustomValidity(message);
    };
    const clear = (event: Event) => {
      const el = event.target as HTMLInputElement;
      if (el.setCustomValidity && el.validationMessage) el.setCustomValidity("");
    };
    document.addEventListener("invalid", invalid, true);
    document.addEventListener("input", clear, true);
    document.addEventListener("change", clear, true);
    return () => {
      document.removeEventListener("invalid", invalid, true);
      document.removeEventListener("input", clear, true);
      document.removeEventListener("change", clear, true);
    };
  }, [text]);
  return null;
}
