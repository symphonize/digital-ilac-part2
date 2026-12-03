"use client";
import { useState, useTransition } from "react";
import { submit } from "@/app/(app)/actions";
import { useFormMessages } from "./Messages";

/** Sends an application. A successful one moves to its page; a refused one says why. */
export function useBocwSubmit() {
  const { fields, errors } = useFormMessages();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const send = (data: FormData) => {
    setError("");
    start(async () => {
      try {
        const result = await submit(data);
        if (result && "error" in result) setError(`${errors[result.error] ?? errors.invalid_value}${result.fields ? ` ${result.fields.map((x) => fields[x] ?? x).join(", ")}` : ""}`);
      } catch (e) {
        if (String((e as { digest?: unknown })?.digest).startsWith("NEXT_")) throw e;
        setError(errors.server_error);
      }
    });
  };
  return { send, pending, error, setError };
}
