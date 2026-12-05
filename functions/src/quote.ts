import { estimateFence } from "./fence-pricing.js";
import type { Inquiry } from "./inquiry.js";

export const company =
  "SOFTWARE PARTNER sp. z o.o. · ul. Klecińska 125, 54-413 Wrocław · NIP 8943165368";
export const scope =
  "Szacunek obejmuje materiał i budżet dostawy. Brama, montaż, fundamenty i rozładunek nie są wliczone. Furtki, wyposażenie, dostępność oraz transport wymagają potwierdzenia w indywidualnej ofercie.";
export const money = (value: number) =>
  new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" }).format(
    value,
  );
export function quoteFor(payload: Inquiry) {
  const f = payload.fields;
  return estimateFence({
    length: Number(f.length),
    height: Number(f.height),
    wickets: Number(f.wickets),
    model: f.model,
    delivery: f.delivery as "shared" | "dedicated",
    gate: f.gate === "on",
    sections: f.sections
      ? f.sections.split(";").map((x) => Number(x.trim().replace(",", ".")))
      : undefined,
  });
}
export const quoteNumber = (id: string) =>
  `PF-${id
    .replace(/[^a-z0-9]/gi, "")
    .slice(0, 16)
    .toUpperCase()}`;
export const quoteDate = (date: number) =>
  new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw" }).format(date);
export const quoteLabel = (q: ReturnType<typeof quoteFor>) =>
  q.status === "manual"
    ? "Wycena indywidualna"
    : q.status === "partial"
      ? "Częściowy szacunek bez bramy"
      : "Szacunek orientacyjny";
export function plotNote(payload: Inquiry) {
  const f = payload.fields;
  return f.lengthMode === "plot"
    ? `Obwód prostokątnej działki: 2 × (${f.plotLength} + ${f.plotWidth}) = ${f.length} m. Wstępny szacunek całego obwodu, bez odjęcia otworów na furtki i bramy.`
    : "";
}
