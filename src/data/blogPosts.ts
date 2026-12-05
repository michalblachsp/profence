export type BlogPost = {
  slug: string;
  title: string;
  listingTitle?: string;
  description: string;
  date: string;
  dateModified: string;
  readTime: string;
  author: BlogAuthor;
  image: string;
  featured?: boolean;
  category:
    | "Releases"
    | "CI/CD"
    | "React Native"
    | "Architecture"
    | "Operations"
    | "Serwis i utrzymanie";
  tags: string[];
};

export type BlogAuthor = {
  schemaType?: "Person" | "Organization";
  name: string;
  academicTitle?: string;
  academicStatus?: string;
  role: string;
  company: string;
  avatarSrc: string;
  linkedinUrl: string;
  profilePath?: string;
  bio: string[];
  expertise: string[];
  education?: {
    institution: string;
    description: string;
    period?: string;
  }[];
  publications?: {
    title: string;
    url: string;
  }[];
};

export const michalBlachAuthor: BlogAuthor = {
  name: "Michał Błach",
  role: "Founder & CEO",
  company: "SP Professionals",
  avatarSrc: "/michal-blach-avatar.webp",
  linkedinUrl: "https://www.linkedin.com/in/michal-blach-9b3759161/",
  bio: [
    "Michał helps companies turn manual, fragmented operational workflows into custom software systems built around the way the business actually runs.",
    "With over 10 years of experience in software delivery, enterprise implementations, and workflow design, he focuses on solutions that improve visibility, coordination, and operational efficiency without unnecessary system replacement.",
  ],
  expertise: ["Operational software", "Logistics workflows", "10+ years experience"],
};

export const kacperAuthor: BlogAuthor = {
  name: "Kacper Jagiełło",
  academicTitle: "mgr inż.",
  academicStatus: "PhD Candidate at WUST",
  role: "Project Manager",
  company: "Software Partner Professionals",
  avatarSrc: "/authors/kacper-jagiello.jpg",
  linkedinUrl: "https://pl.linkedin.com/in/kacper-jagie%C5%82%C5%82o-0138911a4",
  profilePath: "/blog/autorzy/kacper-jagiello",
  bio: [
    "Kacper prowadzi projekty na styku przemysłu i IT. W Software Partner Professionals uczestniczy w przekładaniu rzeczywistych procesów organizacji na rozwiązania cyfrowe, w tym system Usterka.",
    "Jest doktorantem Politechniki Wrocławskiej. Zajmuje się modelowaniem procesów z wykorzystaniem CFD, a doświadczenie projektowe łączy z wiedzą o procesach przemysłowych, dokumentacji technicznej i pracy zespołów.",
  ],
  expertise: [
    "Zarządzanie projektami",
    "Procesy przemysłowe",
    "Wdrożenia systemów IT",
    "Modelowanie procesów CFD",
  ],
  education: [
    {
      institution: "Politechnika Wrocławska",
      description:
        "Studia doktoranckie i badania nad modelowaniem procesów z wykorzystaniem obliczeniowej mechaniki płynów (CFD).",
      period: "2021–2027",
    },
  ],
  publications: [
    {
      title: "Towards computational fluid dynamics applications in brewing process",
      url: "https://doi.org/10.1007/s00217-023-04401-y",
    },
  ],
};

export const blogPosts: BlogPost[] = [
{
  "slug": "historia-napraw-urzadzenia",
  "title": "Historia napraw urządzenia – jak wykorzystać ją przy kolejnej awarii?",
  "listingTitle": "Historia napraw urządzenia",
  "description": "Sprawdź, jak wykorzystać historię napraw przy kolejnej awarii oraz powiązać dokumentację z urządzeniem i zgłoszeniem w Usterce.",
  "date": "2026-11-25",
  "dateModified": "2026-11-25",
  "readTime": "3 min",
  "author": kacperAuthor,
  "image": "/blog/covers/historia-napraw-urzadzenia.svg",
  "category": "Serwis i utrzymanie",
  "tags": [
    "historia napraw",
    "urządzenia",
    "dokumentacja serwisowa"
  ]
},
{
  "slug": "najczestsze-bledy-w-protokolach-serwisowych",
  "title": "Najczęstsze błędy w protokołach serwisowych – jak ich unikać?",
  "listingTitle": "Błędy w protokołach serwisowych",
  "description": "Poznaj najczęstsze błędy w protokołach serwisowych. Sprawdź odpowiedzi na pytania o podpisy, zakres dokumentu i przechowywanie protokołów.",
  "date": "2026-11-11",
  "dateModified": "2026-11-25",
  "readTime": "3 min",
  "author": kacperAuthor,
  "image": "/blog/covers/najczestsze-bledy-w-protokolach-serwisowych.svg",
  "category": "Serwis i utrzymanie",
  "tags": [
    "protokół serwisowy",
    "błędy",
    "dokumentacja serwisowa"
  ]
},
{
  "slug": "protokol-serwisowy-wzor",
  "title": "Protokół serwisowy – wzór do pobrania i wypełniony przykład",
  "listingTitle": "Protokół serwisowy: wzór PDF i Word",
  "description": "Pobierz wzór protokołu serwisowego w PDF i Word. Zobacz wypełniony przykład, niezbędne pola i checklistę dokumentacji po naprawie.",
  "date": "2026-11-04",
  "dateModified": "2026-11-25",
  "readTime": "5 min",
  "author": kacperAuthor,
  "image": "/blog/covers/protokol-serwisowy-wzor.svg",
  "category": "Serwis i utrzymanie",
  "tags": [
    "protokół serwisowy",
    "wzór",
    "PDF",
    "Word",
    "protokół naprawy"
  ]
},
{
  "slug": "dokumentacja-serwisowa",
  "title": "Dokumentacja serwisowa – jak uporządkować protokoły i zdjęcia?",
  "listingTitle": "Jak uporządkować dokumentację serwisową?",
  "description": "Jak uporządkować protokoły i zdjęcia? Poznaj proces dokumentowania prac, zasady nazywania plików oraz podział odpowiedzialności w zespole.",
  "date": "2026-11-18",
  "dateModified": "2026-11-25",
  "readTime": "4 min",
  "author": kacperAuthor,
  "image": "/blog/covers/dokumentacja-serwisowa.svg",
  "category": "Serwis i utrzymanie",
  "tags": [
    "dokumentacja serwisowa",
    "historia napraw",
    "protokoły",
    "zdjęcia"
  ]
},
  {
    slug: "cmms-co-to-jest",
    title: "CMMS - co to jest i kiedy sam system zgłoszeń przestaje wystarczać?",
    listingTitle: "CMMS: co to jest i kiedy go potrzebujesz?",
    description: "Czym jest CMMS i czym różni się od systemu zgłoszeń? Poznaj przykłady, checklistę potrzeb i kroki porządkowania utrzymania technicznego.",
    date: "2026-10-19",
    dateModified: "2026-11-09",
    readTime: "6 min",
    author: kacperAuthor,
    image: "/blog/covers/cmms-co-to-jest.svg",
    category: "Serwis i utrzymanie",
    tags: ["CMMS", "utrzymanie ruchu", "urządzenia", "przeglądy", "konserwacja"],
  },
  {
    "slug": "jak-sprawdzic-czy-firma-potrzebuje-cmms",
    "title": "Jak sprawdzić, czy firma potrzebuje CMMS?",
    "description": "Sprawdź checklistę potrzeb i sześć kroków przejścia od obsługi zgłoszeń do uporządkowanego utrzymania technicznego.",
    "date": "2026-10-26",
    "dateModified": "2026-11-09",
    "readTime": "4 min",
    "author": kacperAuthor,
    "image": "/blog/covers/cmms-potrzeby.svg",
    "category": "Serwis i utrzymanie",
    "tags": [
        "CMMS",
        "utrzymanie techniczne",
        "wdrożenie"
    ]
},
  {
    "slug": "najczestsze-bledy-przy-wdrazaniu-cmms",
    "title": "Najczęstsze błędy przy wdrażaniu CMMS",
    "description": "Poznaj cztery błędy przy wdrażaniu CMMS: nadmiar danych, brak odpowiedzialności, niepełną historię i zbyt skomplikowany system.",
    "date": "2026-11-02",
    "dateModified": "2026-11-09",
    "readTime": "2 min",
    "author": kacperAuthor,
    "image": "/blog/covers/cmms-bledy.svg",
    "category": "Serwis i utrzymanie",
    "tags": [
        "CMMS",
        "utrzymanie techniczne",
        "wdrożenie"
    ]
},
  {
    "slug": "cmms-a-system-zgloszen-serwisowych",
    "title": "CMMS a system zgłoszeń serwisowych - jaka jest różnica?",
    "description": "Czym różni się CMMS od systemu zgłoszeń serwisowych? Przykład awarii pompy i porównanie obsługi zgłoszeń, urządzeń, przeglądów oraz historii napraw.",
    "date": "2026-11-09",
    "dateModified": "2026-11-09",
    "readTime": "2 min",
    "author": kacperAuthor,
    "image": "/blog/covers/cmms-porownanie.svg",
    "category": "Serwis i utrzymanie",
    "tags": [
        "CMMS",
        "system zgłoszeń",
        "porównanie",
        "serwis"
    ]
},
  {
    slug: "excel-email-czy-program-serwisowy",
    title:
      "Excel, e-mail czy program do obsługi serwisu? Kiedy warto przejść na dedykowany system",
    listingTitle: "Excel, e-mail czy program serwisowy?",
    description:
      "Excel i e-mail przestają wystarczać przy rosnącej liczbie zgłoszeń? Zobacz, kiedy warto wdrożyć program do obsługi serwisu i jak przygotować zmianę.",
    date: "2026-09-30",
    dateModified: "2026-09-30",
    readTime: "8 min",
    author: kacperAuthor,
    image: "/blog/covers/excel-email-program-serwisowy.svg",
    category: "Serwis i utrzymanie",
    tags: ["program serwisowy", "Excel", "e-mail", "obsługa serwisu"],
  },
  {
    slug: "zgloszenia-serwisowe-od-zgloszenia-do-zamkniecia",
    title:
      "Obsługa zgłoszeń serwisowych – jak uporządkować proces od zgłoszenia do zamknięcia?",
    listingTitle: "Obsługa zgłoszeń serwisowych krok po kroku",
    description:
      "Jak uporządkować zgłoszenia serwisowe? Zobacz formularz, priorytety, statusy, odpowiedzialność i pełny proces od rejestracji do zamknięcia.",
    date: "2026-09-23",
    dateModified: "2026-09-30",
    readTime: "9 min",
    author: kacperAuthor,
    image: "/blog/covers/obsluga-zgloszen-serwisowych.svg",
    category: "Serwis i utrzymanie",
    tags: ["zgłoszenia serwisowe", "system zgłoszeń", "workflow", "serwis"],
  },
  {
    slug: "zglaszanie-usterek-kodem-qr",
    title:
      "Zgłaszanie usterek kodem QR, jak działa i gdzie warto je stosować?",
    listingTitle: "Zgłaszanie usterek kodem QR",
    description:
      "Zobacz, jak działa zgłaszanie usterek kodem QR: od skanowania i formularza po priorytet, przypisanie, realizację i historię serwisową.",
    date: "2026-09-16",
    dateModified: "2026-10-25",
    readTime: "7 min",
    author: kacperAuthor,
    image: "/blog/covers/zglaszanie-usterek-qr.svg",
    category: "Serwis i utrzymanie",
    tags: ["kody QR", "zgłaszanie usterek", "formularz zgłoszenia", "CMMS"],
  },
];
