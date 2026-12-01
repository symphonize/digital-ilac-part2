"use client";
import { useFormMessages } from "./Messages";
import { useState, useTransition } from "react";
import { submit } from "@/app/(app)/actions";

/** A form that saves through the Core API. What was typed stays on screen when the save is refused. */
export function ActionForm({ action, className, reset = false, children }: { action: string; className?: string; reset?: boolean; children: React.ReactNode }) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const t = useFormMessages();
  return (
    <form
      className={className}
      aria-busy={pending}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const form = event.currentTarget;
        const data = new FormData(form, (event.nativeEvent as SubmitEvent).submitter);
        data.set("_action", action);
        setMessage(null);
        start(async () => {
          try {
            const result = await submit(data);
            if (!result) return; // redirected
            if ("ok" in result) {
              if (reset) form.reset();
              setMessage({ ok: true, text: t.saved });
            } else {
              const text = t.errors[result.error] ?? t.errors.invalid_value;
              setMessage({ ok: false, text: result.fields ? `${text} ${result.fields.map((f) => t.fields[f] ?? f).join(", ")}` : text });
            }
          } catch (error) {
            // Next.js signals a redirect by throwing; let it through.
            if (typeof (error as { digest?: unknown })?.digest === "string" && (error as { digest: string }).digest.startsWith("NEXT_")) throw error;
            setMessage({ ok: false, text: t.errors.server_error });
          }
        });
      }}
    >
      <fieldset disabled={pending}>{children}</fieldset>
      {message && <p className={message.ok ? "notice notice-ok" : "notice notice-error"} role={message.ok ? "status" : "alert"}>{message.text}</p>}
    </form>
  );
}
