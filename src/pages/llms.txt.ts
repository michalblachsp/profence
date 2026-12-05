import { siteConfig } from "../lib/seo";
import { seoEnvironment } from "../lib/seo-config";

export function GET() {
  const body = `# Usterka.net

${!seoEnvironment.indexable ? "> Wersja testowa. Nie jest produkcyjnym źródłem informacji.\n" : ""}
Usterka.net to polski system CMMS do obsługi zgłoszeń usterek, zleceń serwisowych, urządzeń i przeglądów technicznych. Wspiera zespoły utrzymania ruchu, serwisu i obsługi technicznej obiektów.

Dostawca: Software Partner sp. z o.o., zgodnie z opublikowaną polityką prywatności.

## Informacje o produkcie
- [Strona główna](${siteConfig.siteUrl}/)
- [Abonament i ceny](${siteConfig.siteUrl}/cennik/abonament)
- [Licencja i rozwój systemu](${siteConfig.siteUrl}/cennik/licencja)
- [Wdrożenia enterprise i integracje](${siteConfig.siteUrl}/rozwiazania/enterprise)
- [Przykłady wdrożeń](${siteConfig.siteUrl}/wdrozenia)
- [Poradniki](${siteConfig.siteUrl}/blog)
- [Kontakt](${siteConfig.siteUrl}/kontakt)
- [Polityka prywatności](${siteConfig.siteUrl}/polityka-prywatnosci)

Ten plik jest eksperymentalnym, niestandardowym zasobem informacyjnym. Źródłem aktualnej oferty są powyższe strony.
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
