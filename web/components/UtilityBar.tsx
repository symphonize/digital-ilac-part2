import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { setPreference } from "@/app/actions";

const SIZES = [["sm", "A-"], ["md", "A"], ["lg", "A+"]] as const;

/** Top strip: skip link, text size, high contrast and language. Each choice is remembered in a cookie. */
export async function UtilityBar() {
  const t = await getTranslations("shell");
  const store = await cookies();
  const size = store.get("text")?.value ?? "md";
  const high = store.get("contrast")?.value === "high";
  return (
    <div className="utility">
      <a href="#main" className="utility-skip">{t("skip")}</a>
      <form action={setPreference} aria-label={t("textSize")}>
        {SIZES.map(([value, label]) => (
          <button key={value} name="text" value={value} aria-pressed={size === value}>{label}</button>
        ))}
      </form>
      <form action={setPreference}>
        <button name="contrast" value={high ? "normal" : "high"} aria-pressed={high}>{t("contrast")}</button>
      </form>
      <form action={setPreference}>
        <button name="lang" value="te" lang="te" aria-pressed={store.get("lang")?.value === "te"}>తెలుగు</button>
        <button name="lang" value="en" lang="en" aria-pressed={store.get("lang")?.value !== "te"}>English</button>
      </form>
    </div>
  );
}
