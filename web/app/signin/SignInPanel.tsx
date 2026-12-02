"use client";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { requestCode, signInWithPassword, verifyCode } from "../actions";

export type Account = { role: string; label: string; person: string; duty: string; email: string; mobile?: string; icon: React.ReactNode };
export type Labels = {
  choose: string; username: string; password: string; submit: string; busy: string; back: string; manual: string;
  codeTitle: string; codeHint: string; code: string; verify: string; verifying: string; failed: string; mobile: string; sendCode: string; codeHintMobile: string;
};

const DOTS = "••••••••••••"; // stands for the account password, which stays on the server
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Choose a person, confirm the filled-in details, then the code step; each stage fills itself in. */
export function SignInPanel({ accounts, off, labels }: { accounts: Account[]; off: boolean; labels: Labels }) {
  const [step, setStep] = useState<"choose" | "details" | "code">("choose");
  const [chosen, setChosen] = useState<Account | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const attempt = useRef(0); // going back abandons whatever is still running
  const byMobile = !!chosen?.mobile; // a worker signs in with a mobile number and a code
  const quick = !!chosen && (byMobile ? username.trim() === chosen.mobile : username === chosen.email && password === DOTS);

  function start(account: Account | null) {
    attempt.current++;
    setChosen(account);
    setUsername(account?.mobile ?? account?.email ?? "");
    setPassword(account ? DOTS : "");
    setCode("");
    setBusy(false);
    setFailed(false);
    setStep("details");
  }
  function back() {
    attempt.current++;
    setBusy(false);
    setFailed(false);
    setCode("");
    setStep("choose");
  }
  async function guard(work: () => Promise<{ error?: true } | void>) {
    try {
      const result = await work();
      if (result?.error) { setBusy(false); setFailed(true); }
    } catch (error) {
      // A successful sign-in redirects, which Next.js signals by throwing.
      if (String((error as { digest?: unknown })?.digest).startsWith("NEXT_")) throw error;
      setBusy(false);
      setFailed(true);
    }
  }
  const submitDetails = (event: React.FormEvent) => {
    event.preventDefault();
    const mine = ++attempt.current;
    setBusy(true);
    setFailed(false);
    void guard(async () => {
      if (!quick) return signInWithPassword(username, password);
      const [result] = await Promise.all([requestCode(chosen!.role), pause(1000)]);
      if (mine !== attempt.current) return;
      if ("error" in result) return result;
      setStep("code");
      setBusy(false);
      await pause(600);
      // One digit after another, as if typed. Typing or going back stops it.
      for (let digits = 1; digits <= result.code.length; digits++) {
        if (mine !== attempt.current) return;
        setCode(result.code.slice(0, digits));
        await pause(220);
      }
      if (mine !== attempt.current) return;
      setBusy(true);
      await pause(600);
      if (mine !== attempt.current) return;
      return verifyCode(chosen!.role, result.code);
    });
  };
  const submitCode = (event: React.FormEvent) => {
    event.preventDefault();
    attempt.current++;
    setBusy(true);
    setFailed(false);
    void guard(() => verifyCode(chosen!.role, code));
  };

  const heading = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (step === "details" && chosen) heading.current?.focus(); }, [step, chosen]);

  // Saved field pages belong to whoever was signed in before.
  useEffect(() => { void globalThis.caches?.delete("ilac-pages"); }, []);

  if (step === "choose") {
    return (
      <>
        <p className="muted">{labels.choose}</p>
        <ul className="people">
          {accounts.map((a) => (
            <li key={a.role}>
              <button type="button" className="person" disabled={off} data-role={a.role} onClick={() => start(a)}>
                <span className="person-icon">{a.icon}</span>
                <span><strong>{a.label}</strong><span>{a.person}</span></span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="link-button" disabled={off} onClick={() => start(null)}>{labels.manual}</button>
      </>
    );
  }
  return (
    <div className="signin-card">
      <button type="button" className="link-button" onClick={back}><ArrowLeft aria-hidden="true" />{labels.back}</button>
      {chosen && (
        <div className="chosen">
          <span className="person-icon">{chosen.icon}</span>
          <span><strong>{chosen.person}</strong><span>{chosen.label}</span><small>{chosen.duty}</small></span>
        </div>
      )}
      {step === "details" ? (
        <form onSubmit={submitDetails} className="manual">
          {byMobile ? (
            <>
              <label htmlFor="username">{labels.mobile}</label>
              <input id="username" className="input" type="tel" inputMode="numeric" autoComplete="tel-national" pattern="[6-9][0-9]{9}" maxLength={10} required value={username} onChange={(e) => setUsername(e.target.value.replace(/\D/g, ""))} />
            </>
          ) : (
            <>
              <label htmlFor="username">{labels.username}</label>
              <input id="username" className="input" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
              <label htmlFor="password">{labels.password}</label>
              <input id="password" type="password" className="input" autoComplete="current-password" required value={password}
                onFocus={(e) => e.target.select()} onChange={(e) => setPassword(e.target.value)} />
            </>
          )}
          <div><button ref={heading} type="submit" className="btn-primary" disabled={busy}>{busy ? labels.busy : byMobile ? labels.sendCode : labels.submit}</button></div>
        </form>
      ) : (
        <form onSubmit={submitCode} className="manual">
          <h2><ShieldCheck aria-hidden="true" />{labels.codeTitle}</h2>
          <p className="muted">{byMobile ? labels.codeHintMobile : labels.codeHint}</p>
          <label htmlFor="code">{labels.code}</label>
          <input id="code" className="input code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required
            value={code} onChange={(e) => { attempt.current++; setBusy(false); setCode(e.target.value.replace(/\D/g, "")); }} />
          <div><button type="submit" className="btn-primary" disabled={busy}>{busy ? labels.verifying : labels.verify}</button></div>
        </form>
      )}
      {failed && <p className="notice notice-error" role="alert">{labels.failed}</p>}
    </div>
  );
}
