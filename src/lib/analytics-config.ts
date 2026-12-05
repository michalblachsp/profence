// Finite inventory of existing UI. No names are derived from user input.
export const CTAS = {
  service_trial: { selector: '[data-analytics-cta="service_trial"]', text: "Wypróbuj przez 14 dni", type: "trial", placement: "service_hero" },
  service_demo: { selector: '[data-analytics-cta="service_demo"]', text: "Zobacz na demo", type: "demo", placement: "service_hero" },
  service_final_trial: { selector: '[data-analytics-cta="service_final_trial"]', text: "Wypróbuj przez 14 dni", type: "trial", placement: "service_final" },
  pricing_intro_trial: { selector: '[data-analytics-cta="pricing_intro_trial"]', text: "Wypróbuj wszystkie moduły przez 14 dni", type: "trial", placement: "pricing_intro_trial" },
  qr_article_mid_trial: { selector: '[data-analytics-cta="qr_article_mid_trial"]', text: "Uruchom zgłoszenia QR. Wypróbuj 14 dni", type: "trial", placement: "qr_article_mid" },
  qr_article_final_trial: { selector: '[data-analytics-cta="qr_article_final_trial"]', text: "Uruchom zgłoszenia QR. Wypróbuj 14 dni", type: "trial", placement: "qr_article_final" },
  "pricing_free": {
    selector: '[data-analytics-cta="pricing_free"]',
    text: "Załóż bezpłatną organizację",
    type: "trial",
    placement: "pricing_free",
  },
  "pricing_final_trial": {
    selector: '[data-analytics-cta="pricing_final_trial"]',
    text: "Zacznij bezpłatnie",
    type: "trial",
    placement: "pricing_final_trial",
  },
  "pricing_final_contact": {
    selector: '[data-analytics-cta="pricing_final_contact"]',
    text: "Porozmawiaj o wdrożeniu",
    type: "contact",
    placement: "pricing_final_contact",
  },
  "pricing_setup": {
    selector: '[data-analytics-cta="pricing_setup"]',
    text: "Zapytaj o uruchomienie",
    type: "contact",
    placement: "pricing_setup",
  },
  "pricing_training": {
    selector: '[data-analytics-cta="pricing_training"]',
    text: "Zapytaj o szkolenie",
    type: "contact",
    placement: "pricing_training",
  },
  "pricing_care": {
    selector: '[data-analytics-cta="pricing_care"]',
    text: "Dobierz zakres opieki",
    type: "contact",
    placement: "pricing_care",
  },
  "pricing_qr": {
    selector: '[data-analytics-cta="pricing_qr"]',
    text: "Zapytaj o naklejki lub tabliczki QR",
    type: "contact",
    placement: "pricing_qr",
  },
  "pricing_devices": {
    selector: '[data-analytics-cta="pricing_devices"]',
    text: "Omów urządzenia i konfigurację",
    type: "contact",
    placement: "pricing_devices",
  },
  "pricing_license": {
    selector: '[data-analytics-cta="pricing_license"]',
    text: "Porozmawiajmy o Twoich potrzebach",
    type: "contact",
    placement: "pricing_license",
  },
  "header_demo": {
    "selector": "[data-cta-location=\"header\"]",
    "text": "Umów demo",
    "type": "demo",
    "placement": "header"
  },
  "mobile_demo": {
    "selector": "[data-cta-location=\"mobile-menu\"]",
    "text": "Umów demo",
    "type": "demo",
    "placement": "mobile_menu"
  },
  "hero_trial": {
    "selector": "[data-cta-location=\"home-hero-primary\"]",
    "text": "Zacznij za darmo",
    "type": "trial",
    "placement": "hero"
  },
  "hero_demo": {
    "selector": "[data-cta-location=\"home-hero-secondary\"]",
    "text": "Umów demo",
    "type": "demo",
    "placement": "hero"
  },
  "features_trial": {
    "selector": "[data-analytics-cta=\"features_trial\"]",
    "text": "Wypróbuj za darmo",
    "type": "trial",
    "placement": "features"
  },
  "features_expert": {
    "selector": "[data-analytics-cta=\"features_expert\"]",
    "text": "Porozmawiaj z ekspertem",
    "type": "contact",
    "placement": "features"
  },
  "getting_started_signup": {
    "selector": "[data-cta-location=\"home-how-to-start\"]",
    "text": "Załóż bezpłatne konto",
    "type": "trial",
    "placement": "getting_started"
  },
  "case_study_details": {
    "selector": ".success-card .case-primary",
    "text": "Zobacz pełne wdrożenie",
    "type": "details",
    "placement": "case_study"
  },
  "case_study_contact": {
    "selector": ".success-card .case-secondary",
    "text": "Porozmawiaj o wdrożeniu",
    "type": "contact",
    "placement": "case_study"
  },
  "final_trial": {
    "selector": "[data-cta-location=\"home-final-cta\"]",
    "text": "Wypróbuj za darmo",
    "type": "trial",
    "placement": "final_cta"
  },
  "final_demo": {
    "selector": "[data-cta-location=\"home-final-cta-secondary\"]",
    "text": "Umów demo",
    "type": "demo",
    "placement": "final_cta"
  },
  "footer_demo": {
    "selector": ".usterka-footer a[href=\"/kontakt#demo\"]",
    "text": "Umów demo",
    "type": "demo",
    "placement": "footer"
  },
  "contact_submit": {
    "selector": "#contact-submit",
    "text": "Wyślij wiadomość",
    "type": "contact",
    "placement": "contact_form"
  },
  "demo_submit": {
    "selector": "#demo-submit",
    "text": "Potwierdź spotkanie",
    "type": "demo",
    "placement": "demo_form"
  },
  "license_hero": {
    "selector": "[data-cta-location=\"license-hero\"]",
    "text": "Zapytaj o wycenę",
    "type": "contact",
    "placement": "license_hero"
  },
  "license_basic": {
    "selector": "[data-cta-location=\"license-basic\"]",
    "text": "Zapytaj o wycenę",
    "type": "contact",
    "placement": "license_basic"
  },
  "license_core": {
    "selector": "[data-cta-location=\"license-core\"]",
    "text": "Zapytaj o wycenę",
    "type": "contact",
    "placement": "license_core"
  },
  "license_business": {
    "selector": "[data-cta-location=\"license-business\"]",
    "text": "Zapytaj o wycenę",
    "type": "contact",
    "placement": "license_business"
  },
  "license_enterprise": {
    "selector": "[data-cta-location=\"license-enterprise\"]",
    "text": "Zobacz Enterprise",
    "type": "details",
    "placement": "license_enterprise"
  },
  "license_final": {
    "selector": "[data-cta-location=\"license-final\"]",
    "text": "Zapytaj o wycenę",
    "type": "contact",
    "placement": "license_final"
  },
  "pricing_start": {
    "selector": "[data-cta-location=\"pricing-start\"]",
    "text": "Wybierz START",
    "type": "trial",
    "placement": "pricing_start"
  },
  "pricing_business": {
    "selector": "[data-cta-location=\"pricing-business\"]",
    "text": "Wybierz BUSINESS",
    "type": "trial",
    "placement": "pricing_business"
  },
  "pricing_pro": {
    "selector": "[data-cta-location=\"pricing-pro\"]",
    "text": "Wybierz PRO",
    "type": "trial",
    "placement": "pricing_pro"
  },
  "enterprise_hero": {
    "selector": "[data-cta-location=\"enterprise-hero\"]",
    "text": "Porozmawiaj o wdrożeniu",
    "type": "contact",
    "placement": "enterprise_hero"
  },
  "enterprise_mid_page": {
    "selector": "[data-cta-location=\"enterprise-mid-page\"]",
    "text": "Porozmawiaj o wdrożeniu",
    "type": "contact",
    "placement": "enterprise_mid_page"
  },
  "enterprise_final": {
    "selector": "[data-cta-location=\"enterprise-final\"]",
    "text": "Umów rozmowę",
    "type": "demo",
    "placement": "enterprise_final"
  },
  "enterprise_final_secondary": {
    "selector": "[data-cta-location=\"enterprise-final-secondary\"]",
    "text": "Wyślij wymagania",
    "type": "contact",
    "placement": "enterprise_final_secondary"
  },
  "case_studies_page": {
    "selector": "[data-cta-location=\"case-studies-page\"]",
    "text": "Umów rozmowę",
    "type": "demo",
    "placement": "case_studies_page"
  },
  "pricing_enterprise": {
    "selector": "[data-analytics-cta=\"pricing_enterprise\"]",
    "text": "Porozmawiajmy",
    "type": "contact",
    "placement": "pricing_enterprise"
  },
  "pricing_extensions": {
    "selector": "[data-analytics-cta=\"pricing_extensions\"]",
    "text": "Zapytaj o rozszerzenia",
    "type": "contact",
    "placement": "pricing_extensions"
  },
  "license_final_demo": {
    "selector": "[data-analytics-cta=\"license_final_demo\"]",
    "text": "Umów demo",
    "type": "demo",
    "placement": "license_final_demo"
  },
  "not_found_contact": {
    "selector": "[data-analytics-cta=\"not_found_contact\"]",
    "text": "Skontaktuj się z nami",
    "type": "contact",
    "placement": "not_found_contact"
  },
  "blog_contact": {
    "selector": "[data-analytics-cta=\"blog_contact\"]",
    "text": "Porozmawiajmy",
    "type": "contact",
    "placement": "blog_contact"
  },
  "article_mid_contact": {
    "selector": "[data-analytics-cta=\"article_mid_contact\"]",
    "text": "Porozmawiajmy",
    "type": "contact",
    "placement": "article_mid_contact"
  },
  "article_final_contact": {
    "selector": "[data-analytics-cta=\"article_final_contact\"]",
    "text": "Porozmawiajmy",
    "type": "contact",
    "placement": "article_final_contact"
  },
  "case_renovation_contact": {
    "selector": "[data-analytics-cta=\"case_renovation_contact\"]",
    "text": "Porozmawiaj o wdrożeniu",
    "type": "contact",
    "placement": "case_renovation_contact"
  },
  "case_food_contact": {
    "selector": "[data-analytics-cta=\"case_food_contact\"]",
    "text": "Porozmawiaj o wdrożeniu",
    "type": "contact",
    "placement": "case_food_contact"
  },
  "case_hotels_contact": {
    "selector": "[data-analytics-cta=\"case_hotels_contact\"]",
    "text": "Porozmawiaj o wdrożeniu",
    "type": "contact",
    "placement": "case_hotels_contact"
  },
  "case_transport_contact": {
    "selector": "[data-analytics-cta=\"case_transport_contact\"]",
    "text": "Porozmawiaj o wdrożeniu",
    "type": "contact",
    "placement": "case_transport_contact"
  },
  "pricing_table_start": {
    "selector": "[data-analytics-cta=\"pricing_table_start\"]",
    "text": "Wybierz START",
    "type": "trial",
    "placement": "pricing_table"
  },
  "pricing_table_business": {
    "selector": "[data-analytics-cta=\"pricing_table_business\"]",
    "text": "Wybierz BUSINESS",
    "type": "trial",
    "placement": "pricing_table"
  },
  "pricing_table_pro": {
    "selector": "[data-analytics-cta=\"pricing_table_pro\"]",
    "text": "Wybierz PRO",
    "type": "trial",
    "placement": "pricing_table"
  },
  "contact_online_demo": {
    "selector": "[href=\"#demo\"]",
    "text": "Umów spotkanie online",
    "type": "demo",
    "placement": "contact"
  },
  "license_extra_scope": {
    "selector": "[data-analytics-cta=\"license_extra_scope\"]",
    "text": "Zapytaj o dodatkowy zakres",
    "type": "contact",
    "placement": "license_extensions"
  },
  "license_setup": {
    "selector": "[data-analytics-cta=\"license_setup\"]",
    "text": "Dodaj do wyceny",
    "type": "contact",
    "placement": "license_setup"
  },
  "license_training": {
    "selector": "[data-analytics-cta=\"license_training\"]",
    "text": "Dodaj do wyceny",
    "type": "contact",
    "placement": "license_training"
  },
  "license_integrations": {
    "selector": "[data-analytics-cta=\"license_integrations\"]",
    "text": "Dodaj do wyceny",
    "type": "contact",
    "placement": "license_integrations"
  },
  "license_support": {
    "selector": "[data-analytics-cta=\"license_support\"]",
    "text": "Dodaj do wyceny",
    "type": "contact",
    "placement": "license_support"
  },
  "license_development": {
    "selector": "[data-analytics-cta=\"license_development\"]",
    "text": "Dodaj do wyceny",
    "type": "contact",
    "placement": "license_development"
  },
  "license_ai": {
    "selector": "[data-analytics-cta=\"license_ai\"]",
    "text": "Dodaj do wyceny",
    "type": "contact",
    "placement": "license_ai"
  }
} as const;
export const SECTIONS = {
  "hero": "[data-analytics-section=\"hero\"]",
  "customers": "[data-analytics-section=\"customers\"]",
  "problem": ".chaos-panel",
  "solution": ".solution",
  "workflow": "#proces-zgloszenia",
  "features": "#funkcjonalnosci",
  "assets": "[data-analytics-section=\"assets\"]",
  "qr": "[data-analytics-section=\"qr\"]",
  "maintenance": "[data-analytics-section=\"maintenance\"]",
  "reporting": "[data-analytics-section=\"reporting\"]",
  "trust": "#stabilnosc-produktu",
  "getting_started": "#jak-to-dziala",
  "case_study": "#historie-sukcesu",
  "faq": "#faq",
  "final_cta": "#contact"
} as const;
export const FAQ_IDS = ["trial", "setup_time", "import", "multisite", "guest_access", "mobile", "integrations", "enterprise"] as const;
export const FEATURE_IDS = ["fault_reporting", "work_orders", "mobile_app", "history", "inspections", "reporting"] as const;
export const NAV_TARGETS = {
  "logo": "/",
  "getting_started": "/#jak-to-dziala",
  "features": "/funkcjonalnosci",
  "enterprise": "/rozwiazania/enterprise",
  "subscription": "/cennik/abonament",
  "license": "/cennik/licencja",
  "cases": "/wdrozenia",
  "blog": "/blog",
  "contact": "/kontakt",
  "login": "/logowanie",
  "workflow": "/#proces-zgloszenia",
  "faq": "/#faq",
  "privacy": "/polityka-prywatnosci",
  "cookies": "/cookies",
  "linkedin": "https://www.linkedin.com/showcase/usterka-net"
} as const;
export const HOME_SECTION_LINKS = [
  { id: 'workflow', target: 'proces-zgloszenia', label: 'Działanie', event: 'nav_home_sections_workflow_click' },
  { id: 'features', target: 'funkcjonalnosci', label: 'Funkcjonalności', event: 'nav_home_sections_features_click' },
  { id: 'capabilities', target: 'mozliwosci-systemu', label: 'Możliwości systemu', event: 'nav_home_sections_capabilities_click' },
  { id: 'stability', target: 'stabilnosc-produktu', label: 'Zaplecze', event: 'nav_home_sections_stability_click' },
  { id: 'getting_started', target: 'jak-to-dziala', label: 'Jak zacząć', event: 'nav_home_sections_getting_started_click' },
  { id: 'cases', target: 'historie-sukcesu', label: 'Wdrożenia', event: 'nav_home_sections_cases_click' },
  { id: 'faq', target: 'faq', label: 'Pytania i odpowiedzi', event: 'nav_home_sections_faq_click' },
  { id: 'contact', target: 'contact', label: 'Wypróbuj system', event: 'nav_home_sections_contact_click' },
] as const;
export const EVENT_NAMES = [
  "service_trial_view",
  "service_trial_click",
  "service_demo_view",
  "service_demo_click",
  "service_final_trial_view",
  "service_final_trial_click",
  "pricing_intro_trial_view",
  "pricing_intro_trial_click",
  ...HOME_SECTION_LINKS.map(link => link.event),
  "qr_article_mid_trial_view",
  "qr_article_mid_trial_click",
  "qr_article_final_trial_view",
  "qr_article_final_trial_click",
  "pricing_free_view",
  "pricing_free_click",
  "pricing_final_trial_view",
  "pricing_final_trial_click",
  "pricing_final_contact_view",
  "pricing_final_contact_click",
  "pricing_setup_view",
  "pricing_setup_click",
  "pricing_training_view",
  "pricing_training_click",
  "pricing_care_view",
  "pricing_care_click",
  "pricing_qr_view",
  "pricing_qr_click",
  "pricing_devices_view",
  "pricing_devices_click",
  "pricing_license_view",
  "pricing_license_click",

  "license_setup_view",
  "license_setup_click",
  "license_training_view",
  "license_training_click",
  "license_integrations_view",
  "license_integrations_click",
  "license_support_view",
  "license_support_click",
  "license_development_view",
  "license_development_click",
  "license_ai_view",
  "license_ai_click",

  "contact_online_demo_view",
  "contact_online_demo_click",
  "license_extra_scope_view",
  "license_extra_scope_click",

  "header_demo_view",
  "header_demo_click",
  "mobile_demo_view",
  "mobile_demo_click",
  "hero_trial_view",
  "hero_trial_click",
  "hero_demo_view",
  "hero_demo_click",
  "features_trial_view",
  "features_trial_click",
  "features_expert_view",
  "features_expert_click",
  "getting_started_signup_view",
  "getting_started_signup_click",
  "case_study_details_view",
  "case_study_details_click",
  "case_study_contact_view",
  "case_study_contact_click",
  "final_trial_view",
  "final_trial_click",
  "final_demo_view",
  "final_demo_click",
  "footer_demo_view",
  "footer_demo_click",
  "contact_submit_view",
  "contact_submit_click",
  "demo_submit_view",
  "demo_submit_click",
  "license_hero_view",
  "license_hero_click",
  "license_basic_view",
  "license_basic_click",
  "license_core_view",
  "license_core_click",
  "license_business_view",
  "license_business_click",
  "license_enterprise_view",
  "license_enterprise_click",
  "license_final_view",
  "license_final_click",
  "pricing_start_view",
  "pricing_start_click",
  "pricing_business_view",
  "pricing_business_click",
  "pricing_pro_view",
  "pricing_pro_click",
  "enterprise_hero_view",
  "enterprise_hero_click",
  "enterprise_mid_page_view",
  "enterprise_mid_page_click",
  "enterprise_final_view",
  "enterprise_final_click",
  "enterprise_final_secondary_view",
  "enterprise_final_secondary_click",
  "case_studies_page_view",
  "case_studies_page_click",
  "pricing_enterprise_view",
  "pricing_enterprise_click",
  "pricing_extensions_view",
  "pricing_extensions_click",
  "license_final_demo_view",
  "license_final_demo_click",
  "not_found_contact_view",
  "not_found_contact_click",
  "blog_contact_view",
  "blog_contact_click",
  "article_mid_contact_view",
  "article_mid_contact_click",
  "article_final_contact_view",
  "article_final_contact_click",
  "case_renovation_contact_view",
  "case_renovation_contact_click",
  "case_food_contact_view",
  "case_food_contact_click",
  "case_hotels_contact_view",
  "case_hotels_contact_click",
  "case_transport_contact_view",
  "case_transport_contact_click",
  "pricing_table_start_view",
  "pricing_table_start_click",
  "pricing_table_business_view",
  "pricing_table_business_click",
  "pricing_table_pro_view",
  "pricing_table_pro_click",
  "hero_section_view",
  "customers_section_view",
  "problem_section_view",
  "solution_section_view",
  "workflow_section_view",
  "features_section_view",
  "assets_section_view",
  "qr_section_view",
  "maintenance_section_view",
  "reporting_section_view",
  "trust_section_view",
  "getting_started_section_view",
  "case_study_section_view",
  "faq_section_view",
  "final_cta_section_view",
  "faq_trial_open",
  "faq_trial_close",
  "faq_setup_time_open",
  "faq_setup_time_close",
  "faq_import_open",
  "faq_import_close",
  "faq_multisite_open",
  "faq_multisite_close",
  "faq_guest_access_open",
  "faq_guest_access_close",
  "faq_mobile_open",
  "faq_mobile_close",
  "faq_integrations_open",
  "faq_integrations_close",
  "faq_enterprise_open",
  "faq_enterprise_close",
  "feature_fault_reporting_view",
  "feature_work_orders_view",
  "feature_mobile_app_view",
  "feature_history_view",
  "feature_inspections_view",
  "feature_reporting_view",
  "nav_header_logo_click",
  "nav_header_getting_started_click",
  "nav_header_features_click",
  "nav_header_enterprise_click",
  "nav_header_subscription_click",
  "nav_header_license_click",
  "nav_header_cases_click",
  "nav_header_blog_click",
  "nav_header_contact_click",
  "nav_header_login_click",
  "nav_header_solutions_open",
  "nav_header_solutions_close",
  "nav_header_pricing_open",
  "nav_header_pricing_close",
  "nav_mobile_getting_started_click",
  "nav_mobile_features_click",
  "nav_mobile_enterprise_click",
  "nav_mobile_subscription_click",
  "nav_mobile_license_click",
  "nav_mobile_cases_click",
  "nav_mobile_blog_click",
  "nav_mobile_contact_click",
  "nav_mobile_login_click",
  "nav_mobile_solutions_open",
  "nav_mobile_solutions_close",
  "nav_mobile_pricing_open",
  "nav_mobile_pricing_close",
  "nav_footer_logo_click",
  "nav_footer_getting_started_click",
  "nav_footer_features_click",
  "nav_footer_enterprise_click",
  "nav_footer_pricing_click",
  "nav_footer_cases_click",
  "nav_footer_login_click",
  "nav_footer_workflow_click",
  "nav_footer_faq_click",
  "nav_footer_privacy_click",
  "nav_footer_cookies_click",
  "nav_footer_linkedin_click",
  "nav_footer_blog_click",
  "nav_footer_contact_click",
  "nav_footer_cookie_settings_click",
  "mobile_menu_open",
  "mobile_menu_close",
  "generate_lead",
  "contact_success",
  "contact_error",
  "demo_booking_success",
  "demo_booking_pending",
  "demo_booking_error",
  "demo_slot_select",
  "contact_form_start",
  "demo_form_start"
] as const;
export type EventName = typeof EVENT_NAMES[number];
export type CtaId = keyof typeof CTAS;
