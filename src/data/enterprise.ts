export type EnterpriseBlock = { type: "paragraph"; text: string } | { type: "list"; items: string[] };
export type EnterpriseSection = { id: string; label: string; title: string; blocks: EnterpriseBlock[] };
export const enterpriseSections: EnterpriseSection[] = [
  {
    "id": "hero",
    "label": "Enterprise",
    "title": "Rozumiemy wdrożenia Enterprise",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Mamy doświadczenie we wdrożeniach dla dużych organizacji i potrafimy dopasować system do ich infrastruktury, procesów i wymagań IT."
      }
    ]
  },
  {
    "id": "environment",
    "label": "Środowisko",
    "title": "Chmura, dedykowane środowisko albo On-premise",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Usterka może działać w naszej infrastrukturze chmurowej, w środowisku przygotowanym dla konkretnej organizacji albo na jej własnej infrastrukturze."
      },
      {
        "type": "paragraph",
        "text": "W zależności od wymagań możemy przygotować:"
      },
      {
        "type": "list",
        "items": [
          "hosting w chmurze,",
          "dedykowane środowisko,",
          "wdrożenie On-premise,",
          "osobne środowiska UAT i PROD,",
          "niezależną konfigurację każdego środowiska."
        ]
      },
      {
        "type": "paragraph",
        "text": "Środowiska testowe, przedprodukcyjne i produkcyjne mogą być od siebie rozdzielone, dzięki czemu zmiany są sprawdzane przed udostępnieniem ich użytkownikom."
      }
    ]
  },
  {
    "id": "scaling",
    "label": "Skalowanie",
    "title": "Infrastruktura, która rośnie razem z organizacją",
    "blocks": [
      {
        "type": "paragraph",
        "text": "W wariancie chmurowym backend Usterki działa na zarządzanych usługach umożliwiających automatyczne skalowanie zasobów."
      },
      {
        "type": "paragraph",
        "text": "Pozwala to zwiększać dostępne zasoby wraz ze wzrostem liczby użytkowników, operacji i obciążenia systemu bez ręcznego przebudowywania infrastruktury."
      }
    ]
  },
  {
    "id": "integrations",
    "label": "Integracje",
    "title": "Połącz Usterkę z systemami, które już masz",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Usterka nie musi działać jako osobne, zamknięte narzędzie."
      },
      {
        "type": "paragraph",
        "text": "Możemy przygotować wymianę danych z:"
      },
      {
        "type": "list",
        "items": [
          "systemami ERP,",
          "Microsoft 365,",
          "Power BI i innymi narzędziami BI,",
          "systemami finansowymi i magazynowymi,",
          "aplikacjami wewnętrznymi,",
          "hurtowniami i innymi źródłami danych."
        ]
      },
      {
        "type": "paragraph",
        "text": "Dostępne są integracje przez REST API, webhooki, ETL oraz połączenia przygotowane pod konkretny system klienta."
      },
      {
        "type": "paragraph",
        "text": "Przed rozpoczęciem prac ustalamy, jakie dane mają być wymieniane, w którą stronę oraz który system jest ich źródłem."
      }
    ]
  },
  {
    "id": "analytics",
    "label": "Dane i raportowanie",
    "title": "Dane operacyjne w Twoich narzędziach BI",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Dane operacyjne z Usterki mogą być udostępniane do Power BI lub innych narzędzi analitycznych używanych w organizacji."
      },
      {
        "type": "paragraph",
        "text": "Pozwala to łączyć informacje o zgłoszeniach, pracach technicznych i infrastrukturze z danymi pochodzącymi z ERP, finansów, magazynu lub innych systemów."
      },
      {
        "type": "paragraph",
        "text": "System umożliwia także eksport danych do plików i zewnętrznych narzędzi analitycznych."
      }
    ]
  },
  {
    "id": "access",
    "label": "Logowanie i dostęp",
    "title": "Firmowe konta. Właściwy zakres dostępu.",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Usterkę możemy połączyć z istniejącym systemem logowania, dzięki czemu pracownicy korzystają z firmowych kont zamiast tworzyć osobne dane dostępowe."
      },
      {
        "type": "paragraph",
        "text": "Możliwe warianty obejmują m.in.:"
      },
      {
        "type": "list",
        "items": [
          "Microsoft Entra ID / Azure AD,",
          "Google Workspace / Google SSO,",
          "LDAP,",
          "inne firmowe systemy tożsamości po uzgodnieniu integracji."
        ]
      },
      {
        "type": "paragraph",
        "text": "Po zalogowaniu dostęp do danych i funkcji Usterki może być dodatkowo ograniczany przez role i zakres odpowiedzialności użytkownika. System wspiera również niestandardowe role oraz granularną kontrolę dostępu."
      }
    ]
  },
  {
    "id": "procedures",
    "label": "Procedury i checklisty",
    "title": "Twój standard pracy zapisany w systemie",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Jeżeli przegląd, odbiór, kontrola albo praca serwisowa musi przebiegać według określonej procedury, możemy odwzorować ją bezpośrednio w Usterce."
      },
      {
        "type": "paragraph",
        "text": "Procedura może zawierać:"
      },
      {
        "type": "list",
        "items": [
          "kolejne kroki do wykonania,",
          "formularze i wymagane pola,",
          "zdjęcia i dokumenty,",
          "potwierdzenia wykonania,",
          "przypisanie do konkretnego urządzenia lub elementu,",
          "zapis wyników i historię realizacji."
        ]
      },
      {
        "type": "paragraph",
        "text": "Usterka umożliwia tworzenie, publikowanie, wersjonowanie i archiwizowanie procedur oraz checklist."
      }
    ]
  },
  {
    "id": "custom",
    "label": "Dostosowanie systemu",
    "title": "Najpierw konfiguracja. Potem dedykowany rozwój.",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Najpierw sprawdzamy, czy proces można zrealizować standardowymi funkcjami i konfiguracją Usterki."
      },
      {
        "type": "paragraph",
        "text": "Jeżeli nie, możemy przygotować:"
      },
      {
        "type": "list",
        "items": [
          "dodatkowe formularze i pola,",
          "własne reguły procesu,",
          "automatyzacje,",
          "dedykowane raporty,",
          "dodatkowe integracje,",
          "zmiany w istniejących funkcjach,",
          "nowe funkcje przygotowane dla konkretnego wdrożenia."
        ]
      },
      {
        "type": "paragraph",
        "text": "Zakres prac rozdzielamy na standard systemu, konfigurację i elementy wymagające dodatkowych prac."
      }
    ]
  },
  {
    "id": "communication",
    "label": "Komunikacja",
    "title": "Własne kanały, spójne wiadomości",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Usterka może korzystać z infrastruktury komunikacyjnej klienta."
      },
      {
        "type": "paragraph",
        "text": "Możemy skonfigurować:"
      },
      {
        "type": "list",
        "items": [
          "własny serwer SMTP,",
          "firmową domenę nadawcy,",
          "własnego dostawcę SMS,",
          "własne szablony wiadomości,",
          "wielojęzyczną komunikację."
        ]
      },
      {
        "type": "paragraph",
        "text": "System obsługuje również e-mail, SMS, powiadomienia push i powiadomienia systemowe."
      }
    ]
  },
  {
    "id": "security",
    "label": "Bezpieczeństwo",
    "title": "Ochrona na poziomie aplikacji i środowiska",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Ruch HTTP/HTTPS może być chroniony przez AWS WAF."
      },
      {
        "type": "paragraph",
        "text": "Mechanizm umożliwia m.in. ograniczanie nadmiernej liczby zapytań, ruchu botów, prób skanowania aplikacji oraz wybranych ataków na warstwę HTTP/HTTPS. Może również ograniczać skutki części nadużyć wolumetrycznych na poziomie aplikacji."
      },
      {
        "type": "paragraph",
        "text": "Dostęp do chronionych operacji jest sprawdzany po stronie backendu na podstawie tożsamości i uprawnień użytkownika, niezależnie od tego, co widoczne jest w interfejsie aplikacji."
      },
      {
        "type": "paragraph",
        "text": "UAT i PROD mogą posiadać niezależne dane, użytkowników, konfigurację i parametry środowiskowe."
      },
      {
        "type": "paragraph",
        "text": "Pozwala to testować zmiany przed wdrożeniem ich na produkcję."
      },
      {
        "type": "paragraph",
        "text": "System rejestruje błędy aplikacyjne, problemy z uwierzytelnianiem oraz zdarzenia techniczne potrzebne do analizy incydentów i diagnostyki działania systemu."
      }
    ]
  },
  {
    "id": "hosting",
    "label": "Hosting",
    "title": "Odpowiedzialność za działanie środowiska",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Jeżeli odpowiadamy za hosting systemu, utrzymanie może obejmować:"
      },
      {
        "type": "list",
        "items": [
          "monitoring działania,",
          "wykonywanie kopii zapasowych,",
          "utrzymanie infrastruktury,",
          "zapewnienie dostępności środowiska,",
          "analizę i usuwanie błędów."
        ]
      },
      {
        "type": "paragraph",
        "text": "Zakres tych usług może zostać ustalony dla konkretnego wdrożenia."
      }
    ]
  },
  {
    "id": "implementation",
    "label": "Wdrożenie i migracja",
    "title": "Od przygotowania danych do startu produkcyjnego",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Przy wdrożeniu Enterprise nie musisz samodzielnie konfigurować środowiska ani przenosić danych."
      },
      {
        "type": "paragraph",
        "text": "Możemy przejąć m.in.:"
      },
      {
        "type": "paragraph",
        "text": "Przygotowanie struktury organizacji, lokalizacji, użytkowników, ról, uprawnień i ustawień potrzebnych przed startem."
      },
      {
        "type": "paragraph",
        "text": "Przygotowanie UAT i PROD oraz konfiguracji wymaganej dla konkretnego modelu hostingu."
      },
      {
        "type": "paragraph",
        "text": "Masowy import lokalizacji, urządzeń i innych danych z przygotowanych arkuszy."
      },
      {
        "type": "paragraph",
        "text": "Przeniesienie danych z istniejących systemów lub innych źródeł."
      },
      {
        "type": "paragraph",
        "text": "Połączenie Usterki z Microsoft Entra ID, Google Workspace, LDAP lub innym systemem logowania."
      },
      {
        "type": "paragraph",
        "text": "Konfiguracja połączeń z ERP, Power BI, Microsoft 365 lub systemami wewnętrznymi."
      },
      {
        "type": "paragraph",
        "text": "Przygotowanie formularzy, checklist i procedur odpowiadających procesom organizacji."
      },
      {
        "type": "paragraph",
        "text": "Sprawdzenie konfiguracji, integracji i dostosowań przed uruchomieniem produkcyjnym."
      },
      {
        "type": "paragraph",
        "text": "Uruchomienie systemu dla użytkowników oraz wsparcie przy przejściu na środowisko produkcyjne."
      },
      {
        "type": "paragraph",
        "text": "Szkolenia dla administratorów i użytkowników dopasowane do zakresu wdrożenia."
      },
      {
        "type": "paragraph",
        "text": "Aktualna oferta przewiduje osobno wdrożenie Enterprise, import danych, migrację oraz szkolenia administratorów i użytkowników."
      }
    ]
  },
  {
    "id": "testing",
    "label": "Testy i odbiór",
    "title": "Najpierw sprawdź. Potem uruchom.",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Przy wdrożeniu Enterprise nowe funkcje, integracje i konfiguracje mogą zostać najpierw udostępnione na środowisku testowym."
      },
      {
        "type": "paragraph",
        "text": "Można tam zweryfikować:"
      },
      {
        "type": "list",
        "items": [
          "procesy,",
          "formularze,",
          "role i uprawnienia,",
          "raporty,",
          "integracje,",
          "przygotowane dostosowania."
        ]
      },
      {
        "type": "paragraph",
        "text": "Dopiero po zakończeniu testów ustalony zakres trafia na środowisko produkcyjne."
      }
    ]
  },
  {
    "id": "sla",
    "label": "SLA i utrzymanie",
    "title": "Warunki wsparcia ustalone dla Twojej organizacji",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Możemy odpowiadać za długoterminowe utrzymanie Usterki, a nie tylko jej pierwsze uruchomienie."
      },
      {
        "type": "paragraph",
        "text": "Zakres może obejmować:"
      },
      {
        "type": "list",
        "items": [
          "monitoring,",
          "kopie zapasowe,",
          "utrzymanie infrastruktury,",
          "obsługę błędów,",
          "klasy incydentów,",
          "ustalone czasy reakcji,",
          "eskalację problemów,",
          "planowane prace serwisowe,",
          "wsparcie 24/7, jeżeli wymaga tego projekt."
        ]
      },
      {
        "type": "paragraph",
        "text": "Warunki mogą zostać opisane w indywidualnym SLA dla konkretnej organizacji."
      }
    ]
  },
  {
    "id": "updates",
    "label": "Aktualizacje i rozwój",
    "title": "System rozwijany także po wdrożeniu",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Usterka jest aktywnie rozwijanym produktem."
      },
      {
        "type": "paragraph",
        "text": "W ramach utrzymania możemy realizować:"
      },
      {
        "type": "list",
        "items": [
          "poprawki błędów,",
          "aktualizacje utrzymaniowe,",
          "poprawki bezpieczeństwa,",
          "aktualizacje infrastruktury,",
          "usprawnienia istniejących funkcji."
        ]
      },
      {
        "type": "paragraph",
        "text": "Osobno możemy rozwijać system o nowe integracje, raporty, automatyzacje i funkcje wynikające z potrzeb organizacji."
      },
      {
        "type": "paragraph",
        "text": "Aktualny model utrzymania obejmuje usuwanie błędów oraz wdrażanie poprawek i aktualizacji utrzymaniowych."
      }
    ]
  },
  {
    "id": "extensions",
    "label": "Opcjonalne usługi",
    "title": "Dobierz zakres do swojego wdrożenia",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Zakres projektu można rozszerzyć o usługi potrzebne przy konkretnym wdrożeniu."
      },
      {
        "type": "paragraph",
        "text": "Konfiguracja i uruchomienie, import Excel, migracja danych, szkolenia administratorów i użytkowników."
      },
      {
        "type": "paragraph",
        "text": "Microsoft SSO / Entra ID, Google SSO, LDAP, Power BI, ERP, REST API, ETL oraz integracje dedykowane. W obecnej ofercie Power BI, ERP, REST API, ETL i integracje dedykowane występują jako osobne opcje dodatkowe."
      },
      {
        "type": "paragraph",
        "text": "Powiadomienia e-mail, SMS, własny SMTP, własny dostawca SMS i własne szablony wiadomości."
      },
      {
        "type": "paragraph",
        "text": "Enterprise SLA, stałe wsparcie systemu oraz pakiety prac rozwojowych."
      }
    ]
  },
  {
    "id": "ai",
    "label": "AI i analityka",
    "title": "Więcej wiedzy z danych operacyjnych",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Dla większych wdrożeń możemy przygotować dodatkowe rozwiązania analityczne wykorzystujące dane zgromadzone w Usterce i innych systemach organizacji."
      },
      {
        "type": "paragraph",
        "text": "Asystent umożliwiający pracę z danymi operacyjnymi i raportami."
      },
      {
        "type": "paragraph",
        "text": "Automatyczne podsumowania i informacje przygotowane dla kadry zarządzającej."
      },
      {
        "type": "paragraph",
        "text": "Analiza danych dotyczących zgłoszeń, zespołów, prac technicznych i infrastruktury."
      },
      {
        "type": "paragraph",
        "text": "Łączenie danych operacyjnych z informacjami finansowymi."
      },
      {
        "type": "paragraph",
        "text": "Analiza kosztów związanych z awariami i przestojami."
      },
      {
        "type": "paragraph",
        "text": "Analiza kosztów i wyników operacyjnych w odniesieniu do kontraktów lub klientów."
      },
      {
        "type": "paragraph",
        "text": "Te obszary są również przewidziane w aktualnej ofercie jako dodatkowe rozwiązania AI i analityczne."
      }
    ]
  },
  {
    "id": "documentation",
    "label": "Dokumentacja i dostępność",
    "title": "Materiały dla Twojego zespołu IT",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Przy wdrożeniu Enterprise możemy przygotować materiały potrzebne do wewnętrznej oceny rozwiązania."
      },
      {
        "type": "paragraph",
        "text": "W zależności od projektu mogą obejmować:"
      },
      {
        "type": "list",
        "items": [
          "opis architektury i zastosowanych zabezpieczeń,",
          "opis środowisk,",
          "sposób przetwarzania danych,",
          "politykę prywatności,",
          "umowę powierzenia przetwarzania danych,",
          "opis zasad utrzymania i SLA,",
          "dokumentację dostępności cyfrowej."
        ]
      },
      {
        "type": "paragraph",
        "text": "Usterka posiada deklarację zgodności z WCAG 2.1 AA dla aplikacji webowej i mobilnej."
      },
      {
        "type": "paragraph",
        "text": "Zakres obejmuje m.in. obsługę klawiatury, technologie asystujące, czytniki ekranu, kontrast oraz dostępność komponentów aplikacji mobilnej."
      }
    ]
  },
  {
    "id": "final",
    "label": "Enterprise",
    "title": "Porozmawiajmy o wymaganiach Twojej organizacji",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Jeżeli masz własne wymagania dotyczące infrastruktury, SSO, integracji, bezpieczeństwa, procedur lub utrzymania, przejdziemy je wspólnie z Twoim zespołem i przygotujemy odpowiedni zakres wdrożenia."
      }
    ]
  }
];
