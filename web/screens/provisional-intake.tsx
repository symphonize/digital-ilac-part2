import { randomUUID } from "node:crypto";
import { getLocale } from "next-intl/server";
import { ActionForm } from "@/components/ActionForm";
import { CHOICES, choiceText } from "@/lib/bocw-form";
import type { ConfigVersion } from "./types";
import { Field, Select, words } from "./ui";

const DOC_KINDS = ["photo", "identity", "address", "bocw_card"] as const;
const SOURCES = ["walk_in", "outreach", "labour_adda", "worksite"] as const;

/** Provisional worker intake (Form LA-01) without requiring Aadhaar, calling `register_person`. */
export async function ProvisionalIntake({ rule, labels: l }: { rule?: ConfigVersion; labels: Record<string, string> }) {
  const [{ f, v }, locale] = await Promise.all([words(), getLocale()]);
  const te = locale === "te";
  const req = new Set(rule?.value.required ?? ["gender", "mobile", "dob"]);
  const extra = rule?.value.extra ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const ruleNote = l.provRuleNote
    .replace("{version}", String(rule?.version ?? 1))
    .replace("{threshold}", String(rule?.value.duplicate_threshold ?? 60));

  return (
    <ActionForm action="register_person" className="stack">
      <input type="hidden" name="request_id" value={randomUUID()} />
      <section className="panel">
        <p>{l.provIntro}</p>
        <p className="muted">{ruleNote}</p>
      </section>

      <section className="panel">
        <h2>{l.workerTitle}</h2>
        <div className="form-grid">
          <Field name="name_en" id="prov-name_en" label={f("name_en")} required minLength={2} maxLength={120} />
          <Select
            name="gender"
            id="prov-gender"
            label={f("gender")}
            required={req.has("gender")}
            blank
            options={["female", "male", "other"].map((g) => [g, v(g)])}
          />
          <Field
            name="dob"
            id="prov-dob"
            label={f("dob")}
            type="date"
            required={req.has("dob")}
            min="1900-01-02"
            max={today}
          />
          <Field
            name="mobile"
            id="prov-mobile"
            label={f("mobile")}
            required={req.has("mobile")}
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
          />
          <Select
            name="occupation"
            id="prov-occupation"
            label={f("occupation")}
            required={req.has("occupation")}
            blank
            options={CHOICES.trade.map((o) => [o, choiceText(l, o)])}
          />
          <Field
            name="experience_years"
            id="prov-experience_years"
            label={f("experience_years")}
            type="number"
            min={0}
            max={60}
          />
          <Select
            name="source"
            id="prov-source"
            label={f("source")}
            defaultValue="walk_in"
            options={SOURCES.map((s) => [s, v(s)])}
          />
          <Field
            name="address"
            id="prov-address"
            label={f("address")}
            required={req.has("address")}
            maxLength={300}
            wide
            placeholder="Origin / destination district, mandal, village or worksite camp"
          />
        </div>
      </section>

      {extra.length > 0 && (
        <section className="panel">
          <h2>{l.extraTitle}</h2>
          <div className="form-grid">
            {extra.map((e) => (
              <Field
                key={e.key}
                name={`extra_${e.key}`}
                id={`prov-extra-${e.key}`}
                label={te ? e.label_te : e.label_en}
                required={e.required}
                maxLength={200}
              />
            ))}
          </div>
        </section>
      )}

      <section className="panel">
        <h2>{l.provLa01Title}</h2>
        <div className="form-grid">
          <Select
            name="preferred_language"
            id="prov-preferred_language"
            label={l.provPreferredLang}
            defaultValue={te ? "te" : "en"}
            options={[
              ["en", "English"],
              ["te", "తెలుగు"],
            ]}
          />
          <Field
            name="lawful_basis"
            id="prov-lawful_basis"
            label={l.provLawfulBasis}
            defaultValue="DPDP Act s.6 — informed consent at ILAC desk"
            maxLength={120}
          />
          <Field
            name="missing"
            id="prov-missing"
            label={l.provMissing}
            defaultValue={l.provMissingPlaceholder}
            maxLength={300}
            wide
          />
          <Field
            name="service_needs"
            id="prov-service_needs"
            label={l.provServiceNeeds}
            maxLength={500}
            wide
          />
          <Field name="review_date" id="prov-review_date" label={f("review_on")} type="date" min={today} />
          <Field name="next_action" id="prov-next_action" label={f("action")} maxLength={300} wide />
        </div>
      </section>

      <section className="panel">
        <h2>{l.provDocsTitle}</h2>
        <div className="checks">
          {DOC_KINDS.map((kind) => (
            <label key={kind}>
              <input type="checkbox" name={`doc_${kind}`} value="true" /> {v(`doc_${kind}`)}
            </label>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>{l.provConsentTitle}</h2>
        <p className="muted">{l.provConsentHint}</p>
        <div className="checks">
          <label>
            <input type="checkbox" name="consent_registration" value="true" required /> {v("consent_registration")}{" "}
            <span className="req" aria-hidden="true">*</span>
          </label>
          <label>
            <input type="checkbox" name="consent_notices" value="true" /> {v("consent_notices")}
          </label>
        </div>
      </section>

      <div className="form-actions">
        <button className="btn btn-main">{l.provSubmit}</button>
      </div>
    </ActionForm>
  );
}

