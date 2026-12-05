import type { FAQItem } from "../lib/seo";
import { stripHtml } from "../lib/seo";

export type FAQEntry = FAQItem & {
  answerHtml: string;
};

const entries: Omit<FAQEntry, "answer">[] = [
  {
    question: "Czy mogę wypróbować Usterkę przed zakupem?",
    answerHtml: "<p>Tak. Możesz założyć konto testowe i sprawdzić system na własnym procesie, bez podawania karty płatniczej. Jeśli potrzebujesz pomocy, możemy też pokazać Usterkę podczas krótkiego demo.</p>",
  },
  {
    question: "Ile czasu zajmuje rozpoczęcie pracy z Usterką?",
    answerHtml: "<p>W prostym przypadku możesz zacząć samodzielnie: zakładasz konto, dodajesz obiekty i użytkowników i możesz przyjmować pierwsze zgłoszenia.</p>\n<p>Jeśli masz większą organizację lub dużo danych do przeniesienia, możemy pomóc przygotować strukturę i uruchomić system.</p>",
  },
  {
    question: "Czy muszę ręcznie dodawać wszystkie obiekty, lokalizacje i urządzenia?",
    answerHtml: "<p>Nie. Przy większej liczbie danych nasz wdrożeniowiec może pomóc w ich imporcie oraz doradzić, jak najlepiej odwzorować strukturę firmy w Usterce.</p>\n<p>Dzięki temu nie musisz zaczynać od ręcznego przepisywania całej infrastruktury.</p>",
  },
  {
    question: "Czy Usterka nadaje się do firmy z wieloma siedzibami i lokalizacjami?",
    answerHtml: "<p>Tak. W jednej organizacji możesz odwzorować wiele siedzib, oddziałów lub obiektów, a w każdej z nich utworzyć własne lokalizacje, pomieszczenia i elementy infrastruktury.</p>\n<p>Przykładowa struktura może wyglądać tak:</p>\n<p><strong>firma → siedziba / oddział → lokalizacja → urządzenie lub element</strong></p>\n<p>Centrala może mieć dostęp do całej organizacji, a lokalni managerowie i zespoły tylko do swoich siedzib i lokalizacji.</p>",
  },
  {
    question: "Czy każda osoba zgłaszająca usterkę musi mieć konto?",
    answerHtml: "<p>Nie. W abonamencie zgłoszenia przez kody QR dla zalogowanych użytkowników są dostępne od pakietu START. Publiczne kody QR, umożliwiające zgłaszanie problemów bez logowania i zakładania konta, są dostępne od pakietu BUSINESS.</p>\n<p>Sprawdza się to tam, gdzie zgłoszenia mają przesyłać pracownicy, najemcy, klienci lub inne osoby, które nie potrzebują pełnego dostępu do systemu.</p>",
  },
  {
    question: "Czy Usterka działa na telefonie?",
    answerHtml: "<p>Tak. Usterka ma aplikację mobilną przeznaczoną przede wszystkim do pracy w terenie. Technik może zobaczyć przydzielone zgłoszenia, aktualizować ich status oraz dodawać zdjęcia i informacje z wykonanej pracy.</p>\n<p>Do zarządzania, konfiguracji i analizy dostępna jest również wersja webowa.</p>",
  },
  {
    question: "Czy możemy połączyć Usterkę z innymi systemami?",
    answerHtml: "<p>Tak. W większych wdrożeniach Usterka może być integrowana z innymi narzędziami przez API, webhooki i dedykowane integracje.</p>\n<p>Możliwe są m.in. połączenia z systemami ERP, narzędziami raportowymi czy Power BI. Zakres integracji ustalamy na podstawie konkretnego procesu i systemów używanych w organizacji.</p>",
  },
  {
    question: "Czy Usterka jest dostępna również dla większych organizacji z wymaganiami IT?",
    answerHtml: "<p>Tak. Oprócz standardowego modelu SaaS dostępny jest wariant Enterprise dla organizacji potrzebujących m.in. bardziej rozbudowanych uprawnień, SSO, integracji, dedykowanego środowiska, SLA lub wdrożenia On-premise.</p>",
  },
];

export const faqEntries: FAQEntry[] = entries.map((entry) => ({
  ...entry,
  answer: stripHtml(entry.answerHtml),
}));

export const faqSchemaItems: FAQItem[] = faqEntries.map(({ question, answer }) => ({
  question,
  answer,
}));
