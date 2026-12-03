"use client";
import { useState } from "react";

/** At the end of a trip: everyone came back, or name the people who did not. */
export function ReturnChoice({ people, text }: { people: { id: string; text: string }[]; text: { legend: string; all: string; some: string; who: string } }) {
  const [all, setAll] = useState(true);
  return (
    <fieldset className="checks column">
      <legend>{text.legend}</legend>
      <label><input type="radio" name="all_returned" value="true" checked={all} onChange={() => setAll(true)} /> {text.all}</label>
      <label><input type="radio" name="all_returned" value="false" checked={!all} onChange={() => setAll(false)} /> {text.some}</label>
      {!all && (
        <fieldset className="checks column">
          <legend>{text.who}</legend>
          {people.map((p) => <label key={p.id}><input type="checkbox" name="not_returned" value={p.id} /> {p.text}</label>)}
        </fieldset>
      )}
    </fieldset>
  );
}
