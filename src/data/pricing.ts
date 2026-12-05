export const plans = [
  {
    name: "START",
    price: 36,
    badge: "Podstawowy",
    icon: "start.svg",
    description:
      "Uporządkuj zgłoszenia i przeglądy. Dla zespołów, które potrzebują przyjmować sprawy, przypisywać odpowiedzialność i kontrolować wykonanie.",
    featuresHeading: "W pakiecie:",
    highlights: [
      {
        name: "Obsługa zgłoszeń",
        description: "przyjmowanie, przypisywanie, statusy i priorytety.",
      },
      {
        name: "Historia prac",
        description: "zdjęcia, komentarze, załączniki i archiwum zgłoszeń.",
      },
      {
        name: "Obiekty i urządzenia",
        description:
          "uporządkowana lista oddziałów, lokalizacji i wyposażenia.",
      },
      {
        name: "Zgłoszenia przez QR",
        description: "zgłaszanie usterek przez zalogowanych użytkowników.",
      },
      {
        name: "Przeglądy i zadania cykliczne",
        description: "automatyczne tworzenie powtarzalnych zleceń.",
      },
      {
        name: "Natywne aplikacje na Android i iOS",
        description: "obsługa prac w terenie.",
      },
      {
        name: "Powiadomienia e-mail i push",
        description: "informacje o nowych sprawach i zmianach.",
      },
      {
        name: "Podstawowe role użytkowników",
        description: "administrator, nadzorca, technik i zgłaszający.",
      },
      {
        name: "Podsumowanie zgłoszeń",
        description: "liczba spraw, statusy i podstawowe wskaźniki.",
      }
    ],
    support: [
      "Samodzielne uruchomienie i standardowe wsparcie e-mail.",
      "Wdrożenie, szkolenia i dedykowana opieka są dodatkowo płatne.",
    ],
    cta: "Wybierz START",
    href: "https://app2.usterka.net/register",
  },
  {
    name: "BUSINESS",
    price: 80,
    badge: "Rekomendowany",
    icon: "business.svg",
    description:
      "Planuj prace i zarządzaj utrzymaniem technicznym. Dla organizacji potrzebujących procedur, kalendarza prac, kontroli stanu urządzeń i raportowania.",
    featuresHeading: "Wszystko z pakietu START oraz:",
    highlights: [
      {
        name: "Publiczne zgłoszenia QR bez konta",
        description: "zgłaszanie usterek bez logowania i zakładania konta.",
      },
      {
        name: "Typy zgłoszeń, terminy i dodatkowi wykonawcy",
        description: "",
      },
      {
        name: "Planer prac i przeglądów",
        description: "kalendarz zadań i terminów realizacji.",
      },
      {
        name: "Procedury i listy kontrolne",
        description:
          "instrukcje, wymagane odpowiedzi i dokumentacja wykonania.",
      },
      {
        name: "Zmiana stanu urządzenia lub utworzenie zgłoszenia po procedurze",
        description: "",
      },
      {
        name: "Stan i dostępność urządzeń",
        description:
          "sprawność techniczna, zajętość i historia powiązanych prac.",
      },
      {
        name: "Mapy i lokalizacja",
        description: "obiekty, urządzenia i zgłoszenia na mapie.",
      },
      {
        name: "Tablice pracy Kanban",
        description: "zadania, etapy, podzadania i współpraca zespołu.",
      },
      {
        name: "Raporty z realizacji prac",
        description:
          "zestawienia zgłoszeń oraz czasów reakcji i obsługi, z eksportem do PDF, Excel i CSV.",
      },
      {
        name: "Reguły powiadomień",
        description: "dobór odbiorców i zdarzeń wymagających informacji.",
      },
      {
        name: "Własne role i uprawnienia",
        description: "dopasowanie dostępu do obowiązków użytkowników.",
      },
    ],
    support: [
      "Samodzielne uruchomienie i standardowe wsparcie e-mail.",
      "Wdrożenie, szkolenia i dedykowana opieka są dodatkowo płatne.",
    ],
    cta: "Wybierz BUSINESS",
    href: "https://app2.usterka.net/register",
  },
  {
    name: "PRO",
    price: 120,
    badge: "Pełny zakres",
    icon: "pro.svg",
    description:
      "Zarządzaj dostępnością zespołu i nadzoruj realizację prac. Dla organizacji pracujących zmianowo, z dyżurami i potrzebą bieżącego nadzoru operacyjnego.",
    featuresHeading: "Wszystko z pakietu BUSINESS oraz:",
    highlights: [
      {
        name: "Pracownicy i podwykonawcy",
        description: "organizacja zespołu własnego i zewnętrznego.",
      },
      {
        name: "Stanowiska i kwalifikacje",
        description:
          "kompetencje, uprawnienia zawodowe i terminy ich ważności.",
      },
      {
        name: "Grafiki pracy i dyżury",
        description: "harmonogramy zmian i przypisanie pracowników.",
      },
      {
        name: "Dostępność i obłożenie zespołu",
        description: "godziny pracy, dyżury i przydzielone zgłoszenia.",
      },
      {
        name: "Centrum operacyjne",
        description:
          "konfigurowalne pulpity z bieżącym obrazem prac i infrastruktury.",
      },
      {
        name: "Historia dostępu do zgłoszeń",
        description: "informacja, kto i kiedy przeglądał daną sprawę.",
      },
      {
        name: "Powiadomienia za pomocą SMS",
        description: "wysyłka SMS rozliczana osobno.",
      },
    ],
    support: [
      "Samodzielne uruchomienie i standardowe wsparcie e-mail.",
      "Wdrożenie, szkolenia i dedykowana opieka są dodatkowo płatne.",
    ],
    cta: "Wybierz PRO",
    href: "https://app2.usterka.net/register",
  },
];

export const comparison = plans.map((plan, from) => ({
  title: [
    "Zgłoszenia i przeglądy",
    "Planowanie i utrzymanie techniczne",
    "Zespół i nadzór operacyjny",
  ][from],
  rows: plan.highlights.map((feature) => ({ ...feature, from })),
}));

export const pricingFaq = [
  {
    question: "Czy FREE jest bezpłatny bezterminowo?",
    answer:
      "Tak, możesz korzystać z niego bez ograniczenia czasu, w ramach jednego konta operacyjnego i 10 nowych zgłoszeń miesięcznie.",
  },
  {
    question: "Jak działa limit 10 zgłoszeń?",
    answer:
      "W planie FREE możesz utworzyć 10 nowych zgłoszeń miesięcznie. Po wykorzystaniu limitu możesz nadal obsługiwać istniejące sprawy i przeglądać historię. Nowy limit otrzymasz w kolejnym miesiącu albo możesz przejść na płatny pakiet.",
  },
  {
    question: "Co się dzieje po wykorzystaniu limitu?",
    answer:
      "Możesz nadal pracować na istniejących sprawach i przeglądać historię. Tworzenie kolejnych zgłoszeń będzie możliwe po przejściu na płatny plan lub rozpoczęciu następnego miesiąca. Nie naliczamy automatycznie opłat.",
  },
  {
    question: "Czy w FREE mogę mieć wielu zgłaszających?",
    answer:
      "Tak. Limit jednego konta dotyczy konta operacyjnego. Bezpłatne konta zgłaszających nie zużywają tego miejsca.",
  },
  {
    question: "Czy administrator w FREE może realizować zgłoszenia?",
    answer:
      "Tak. Jedna osoba może skonfigurować organizację, przyjmować zgłoszenia i obsługiwać je samodzielnie. Dodanie kolejnej osoby z płatnymi uprawnieniami wymaga płatnego planu.",
  },
  {
    question: "Czy „bez limitu” oznacza wszystko bez ograniczeń?",
    answer:
      "W płatnych planach dotyczy to liczby zgłoszeń i bezpłatnych kont zgłaszających. Zakres funkcji zależy od planu. Dedykowana opieka nie ma limitu godzin. Wdrożenie standardowe nie ma limitu godzin i rekordów, a szkolenie online limitu czasu i liczby uczestników. Te usługi są dodatkowo płatne. Materiały, sprzęt i dedykowane integracje wyceniamy osobno.",
  },
  {
    question: "Czy samo zalogowanie pracownika powoduje opłatę?",
    answer:
      "Nie. O płatności decydują uprawnienia przypisanej roli. Konta zgłaszających są bezpłatne. Częstotliwość logowania nie zmienia klasyfikacji konta.",
  },
  {
    question: "Czy muszę kupić wdrożenie?",
    answer:
      "Nie. Możesz uruchomić system samodzielnie. Wdrożenie, szkolenie i opiekę zamawiasz wtedy, gdy potrzebujesz pomocy naszego zespołu.",
  },
  {
    question: "Czy zmiana cennika zmienia moją obecną umowę?",
    answer:
      "Nowa oferta dotyczy nowych zamówień. Warunki istniejących umów i ofert indywidualnych pozostają zgodne z ich zapisami.",
  },
];
