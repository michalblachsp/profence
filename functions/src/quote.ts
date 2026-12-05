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
export function quoteFor(payload: Inquiry): ReturnType<typeof estimateFence> {
  if (payload.quoteSnapshot) return payload.quoteSnapshot;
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

export const preferencesNote =
  "Kolor, powierzchnia i podłoże to preferencje do potwierdzenia; nie wpływają na automatyczne obliczenie.";
export const estimateScope =
  "Kwota obejmuje materiał i szacowany koszt transportu. Bez bramy, montażu, fundamentów i rozładunku. Ostateczny koszt dostawy, wyposażenie i dostępność potwierdzimy w ofercie.";
export function quoteCopy(payload: Inquiry) {
  const q = payload.kind === "calculator" ? quoteFor(payload) : undefined;
  const manual = q?.status === "manual";
  const partial = q?.status === "partial";
  const title = !q
    ? "Twoje zapytanie dotarło"
    : manual
      ? "Przygotujemy indywidualną wycenę"
      : partial
        ? "Szacunek bez bramy"
        : "Twój szacunek ogrodzenia";
  const intro = !q
    ? "Sprawdzimy przesłane informacje i skontaktujemy się w sprawie oferty."
    : manual
      ? `${q.reason} Załączony PDF zawiera podsumowanie konfiguracji, bez ceny.`
      : partial
        ? "Wybrana brama przesuwna nie jest uwzględniona w tej kwocie. Wycenimy ją osobno po ustaleniu wymiarów i wyposażenia."
        : "Poniżej znajdziesz orientacyjny koszt swojej konfiguracji. Szczegółowe zestawienie dołączamy w PDF.";
  const action = !q
    ? "Masz projekt lub zdjęcia miejsca montażu? Odpowiedz na tę wiadomość i dołącz pliki. Pomożemy uzupełnić brakujące dane."
    : manual
      ? "Sprawdzimy konfigurację i skontaktujemy się w sprawie oferty. Jeśli chcesz uzupełnić dane, odpowiedz na tę wiadomość."
      : partial
        ? "Odpowiedz na tę wiadomość, aby doprecyzować bramę i otrzymać ofertę na cały zakres."
        : "Jeśli konfiguracja się zgadza, odpisz: „Proszę o ofertę”. Potwierdzimy dostępność, ostateczną cenę i warunki dostawy.";
  return {
    title,
    intro,
    action,
    document: manual
      ? "Podsumowanie konfiguracji do wyceny"
      : "Zestawienie szacunku",
    total: partial ? "Szacunek brutto bez bramy" : "Szacunek brutto",
    scope: manual
      ? "Zakres, wyposażenie, dostępność, transport i cenę ustalimy w indywidualnej ofercie."
      : estimateScope,
  };
}
