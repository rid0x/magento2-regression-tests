# Magento 2 - Regression Test Suite

Kompletny framework testów automatycznych (UI + API) dla sklepu Magento 2 Luma Demo.  
**Playwright + TypeScript** | Desktop + Mobile | Chromium, Firefox, WebKit, Edge

---

## Szybki start

```bash
# 1. Zainstaluj zależności
npm install

# 2. Zainstaluj przeglądarki Playwright
npx playwright install --with-deps

# 3. Skopiuj i dostosuj konfigurację
cp .env.example .env

# 4. Uruchom wszystkie testy
npm test
```

---

## Struktura projektu

```
magento-tests/
├── config/
│   └── env.config.ts          # Konfiguracja środowiska, URL-e, stałe
├── src/
│   ├── api/
│   │   └── magento-api.client.ts   # Klient REST API Magento
│   ├── data/
│   │   └── test-data.factory.ts    # Generatory danych testowych (Faker.js)
│   ├── fixtures/
│   │   └── test.fixtures.ts        # Custom Playwright fixtures (DI)
│   ├── helpers/
│   │   └── utils.ts                # Funkcje pomocnicze (wait, cookies, retry)
│   ├── pages/                      # Page Object Models
│   │   ├── base.page.ts            # Bazowy POM (header, search, nav, messages)
│   │   ├── home.page.ts
│   │   ├── login.page.ts
│   │   ├── register.page.ts
│   │   ├── product.page.ts
│   │   ├── category.page.ts
│   │   ├── cart.page.ts
│   │   ├── checkout.page.ts
│   │   ├── search-results.page.ts
│   │   ├── account.page.ts
│   │   └── index.ts
│   └── types/
│       └── index.ts                # Interfejsy TypeScript
├── tests/
│   ├── global.setup.ts             # Setup: tworzenie test usera przez API
│   ├── ui/                         # Testy UI (przeglądarkowe)
│   │   ├── auth/
│   │   │   ├── login.spec.ts       # 12 testów logowania
│   │   │   └── registration.spec.ts # 8 testów rejestracji
│   │   ├── cart/
│   │   │   └── cart.spec.ts        # 12 testów koszyka + mini-cart
│   │   ├── checkout/
│   │   │   └── checkout.spec.ts    # 8 testów procesu zakupowego
│   │   ├── product/
│   │   │   └── product-page.spec.ts # 15 testów karty produktu
│   │   ├── search/
│   │   │   └── search.spec.ts      # 14 testów wyszukiwarki
│   │   ├── navigation/
│   │   │   └── navigation.spec.ts  # 20 testów nawigacji + kategorii
│   │   └── account/
│   │       └── account.spec.ts     # 8 testów panelu klienta
│   └── api/                        # Testy API (REST)
│       ├── customer/
│       │   └── customer-api.spec.ts # 6 testów endpointów klienta
│       ├── product/
│       │   └── product-api.spec.ts  # 14 testów endpointów produktów
│       ├── cart/
│       │   └── cart-api.spec.ts     # 12 testów koszyka + checkout
│       └── search/
│           └── search-api.spec.ts   # 8 testów wyszukiwania + kategorii
├── .github/workflows/
│   └── regression-tests.yml        # GitHub Actions CI pipeline
├── playwright.config.ts            # Konfiguracja Playwright
├── package.json
├── tsconfig.json
└── .env.example
```

---

## Komendy

### Uruchamianie testów

| Komenda | Opis |
|---------|------|
| `npm test` | Wszystkie testy, wszystkie przeglądarki |
| `npm run test:ui` | Tylko testy UI |
| `npm run test:api` | Tylko testy API |
| `npm run test:smoke` | Testy smoke (tagi `@smoke`) |
| `npm run test:critical` | Testy krytyczne (tagi `@critical`) |
| `npm run test:regression` | Pełna regresja (tagi `@regression`) |

### Według modułu

| Komenda | Opis |
|---------|------|
| `npm run test:ui:auth` | Logowanie + rejestracja |
| `npm run test:ui:cart` | Koszyk + mini-cart |
| `npm run test:ui:product` | Karta produktu |
| `npm run test:ui:checkout` | Proces zakupowy |
| `npm run test:ui:search` | Wyszukiwarka |
| `npm run test:ui:navigation` | Nawigacja + kategorie |
| `npm run test:ui:account` | Panel klienta |

### Według przeglądarki / urządzenia

| Komenda | Opis |
|---------|------|
| `npm run test:desktop` | Chromium + Firefox + WebKit |
| `npm run test:mobile` | Mobile Chrome (Pixel 7) + Mobile Safari (iPhone 14) |
| `npm run test:chromium` | Tylko Chromium |
| `npm run test:firefox` | Tylko Firefox |
| `npm run test:webkit` | Tylko WebKit (Safari) |

### Debugowanie

| Komenda | Opis |
|---------|------|
| `npm run test:headed` | Z widoczną przeglądarką |
| `npm run test:debug` | Tryb debug (krok po kroku) |
| `npm run test:report` | Otwórz raport HTML |

---

## Przeglądarki i urządzenia

| Projekt | Przeglądarka | Viewport | Typ |
|---------|-------------|----------|-----|
| `chromium` | Chrome | 1920x1080 | Desktop |
| `firefox` | Firefox | 1920x1080 | Desktop |
| `webkit` | Safari | 1920x1080 | Desktop |
| `edge` | Edge | 1920x1080 | Desktop |
| `Mobile Chrome` | Chrome | Pixel 7 | Mobile |
| `Mobile Safari` | Safari | iPhone 14 | Mobile |
| `Tablet` | Safari | iPad gen 7 | Tablet |

---

## Architektura

### Page Object Model (POM)
Każda strona sklepu ma dedykowany obiekt z lokatorami i metodami. Dzięki temu:
- Zmiana selektora = zmiana w 1 miejscu
- Testy są czytelne i łatwe w utrzymaniu
- `BasePage` zawiera wspólne elementy (header, search, nav)

### Custom Fixtures
Playwright fixtures wstrzykują gotowe page objecty do testów:
```typescript
test('should login', async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.login(email, password);
});
```

### Test Data Factory
Dynamiczne dane testowe przez Faker.js — żadnych hardcoded wartości:
```typescript
const customer = TestDataFactory.createCustomer();
const address = TestDataFactory.createUSAddress();
```

### API Client
Pełny klient REST API Magento 2 — do testów API i do setupu danych:
```typescript
const api = new MagentoApiClient(request);
const cartId = await api.createGuestCart();
await api.addItemToGuestCart(cartId, { sku: '24-WB04', qty: 1 });
```

### Tagi testów
- `@smoke` — szybkie testy krytycznych ścieżek (~5 min)
- `@critical` — kluczowe scenariusze biznesowe
- `@regression` — pełna regresja (~20 min)

---

## CI/CD (GitHub Actions)

Pipeline uruchamia się automatycznie:
- **Push na `main`/`develop`** → pełna regresja
- **Pull Request** → smoke testy
- **Codziennie o 6:00 UTC** → pełna regresja (scheduled)

Joby działają **równolegle**: API, Chromium, Firefox, WebKit, Mobile.

---

## Uwagi dot. demo store

> Sklep demo (`demo-magento-2.auroracreation.com`) jest **resetowany co 6 godzin**.  
> Konta testowe tworzone przez API mogą zniknąć — `global.setup.ts` odtwarza je automatycznie.

---

## Rozszerzanie

### Dodawanie nowego testu
1. Utwórz plik `tests/ui/<moduł>/nowy-test.spec.ts`
2. Importuj fixtures: `import { test, expect } from '../../src/fixtures/test.fixtures'`
3. Użyj page objectów z fixtures

### Dodawanie nowej strony (POM)
1. Utwórz `src/pages/nowa-strona.page.ts` (extends `BasePage`)
2. Wyeksportuj z `src/pages/index.ts`
3. Dodaj fixture w `src/fixtures/test.fixtures.ts`

### Dodawanie nowego endpointu API
1. Dodaj route w `config/env.config.ts` → `API_ROUTES`
2. Dodaj metodę w `src/api/magento-api.client.ts`
3. Napisz test w `tests/api/`
