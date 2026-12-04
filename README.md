# All_Right_AQA

Тестове завдання QA Automation Engineer (Middle): UI-тести [saucedemo.com](https://www.saucedemo.com) і API-тести [restful-booker](https://restful-booker.herokuapp.com/apidoc) на **Playwright + TypeScript**, CI на GitHub Actions, журнал роботи з AI-агентом і бонусний генератор тестів із текстового тест-кейсу.

- [Запуск](#запуск)
- [Структура](#структура)
- [Що покрито](#що-покрито)
- [Що свідомо не покрито](#що-свідомо-не-покрито)
- [Знайдені баги](#знайдені-баги)
- [CI](#ci)
- [Бонус: тест-кейс → Playwright-тест](#бонус-тест-кейс--playwright-тест)
- [AI_WORKLOG.md](AI_WORKLOG.md)

## Запуск

Потрібно: Node.js 20+ (CI використовує 22).

```bash
npm ci
npx playwright install chromium
npm test                 # UI + API
```

| Команда | Що робить |
|---|---|
| `npm run test:ui` | тільки UI (saucedemo) |
| `npm run test:api` | тільки API (restful-booker) |
| `npm run test:smoke` | тести з тегом `@smoke` |
| `npx playwright test -g "TC-CHK-001"` | один тест за ID |
| `npx playwright test --grep @known-bug` | тести на знайдені баги |
| `npm run report` | відкрити HTML-звіт останнього прогону |
| `npm run typecheck` | `tsc --noEmit` |

Облікові дані й адреси мають дефолти в [`src/config/env.ts`](src/config/env.ts) (це публічні тестові акаунти) і перевизначаються змінними оточення: `UI_BASE_URL`, `SAUCE_USERNAME`, `SAUCE_PASSWORD`, `SAUCE_LOCKED_USERNAME`, `API_BASE_URL`, `BOOKER_USERNAME`, `BOOKER_PASSWORD`.

## Структура

```
src/
  config/env.ts                    базові URL і облікові дані
  ui/
    pages/*.page.ts                Page Objects: Login, Inventory, Cart, CheckoutInformation, CheckoutOverview, CheckoutComplete
    components/header.component.ts хедер: кошик, бейдж, бокове меню (Logout, Reset App State)
    fixtures/ui.fixture.ts         фікстури page objects + loggedInInventoryPage
    test-data/ui.data.ts           товари і ціни, точні тексти UI, buildCustomer()
    helpers/format.ts              парсинг цін, slug для data-test
  api/
    clients/booker.client.ts       єдина точка виклику APIRequestContext, endpoints як enum
    builders/booking.builder.ts    тіла запитів з overrides, дати відносно сьогодні
    fixtures/api.fixture.ts        booker, token, createdBooking, автоочищення бронювань
    models/booking.model.ts        типи запитів/відповідей
tests/
  ui/        login, catalog, cart, checkout
  api/       booking-flow, booking-negative
  generated/ результат бонусного генератора
bonus/       генератор, вхідні тест-кейси, сирий вихід моделі і логи прогонів
```

Правила, яких дотримується код: локатори тільки в page objects (`getByTestId` по `data-test` або `getByRole`); кожен крок — окремий `test.step()`; назви `[TC-<ABBR>-<NNN>] Positive|Negative - ...`; теги `@smoke`/`@regression`, `@ui`/`@api`, `@known-bug`; без `waitForTimeout`; асертяться лише значення, підтверджені на живій системі. Повний перелік — у [`CLAUDE.md`](CLAUDE.md).

## Що покрито

### UI — saucedemo (13 тестів: 11 проходять, 2 — known-bug)

| ID | Сценарій | Тип |
|---|---|---|
| TC-LGN-001 | Логін `standard_user` → сторінка Products, 6 товарів | Positive, smoke |
| TC-LGN-002 | `locked_out_user` — помилка блокування, лишається на логіні | Negative |
| TC-LGN-003 | Неправильний пароль — помилка облікових даних | Negative |
| TC-LGN-004 | Порожній username — «Username is required» | Negative / граничний |
| TC-LGN-005 | Прямий перехід на `/inventory.html` без сесії — редірект і помилка | Negative |
| TC-CAT-001 | Каталог: 6 товарів, назви, ціни, кнопки, сортування за замовчуванням A→Z | Positive, smoke |
| TC-CAT-002 | Сортування Price (low to high) | Positive |
| TC-CAT-003 | Сортування Name (Z to A) | Positive |
| TC-CRT-001 | Додати 2 товари → бейдж, кнопки Remove, вміст кошика; видалити 1; стан після reload | Positive, smoke |
| TC-CRT-002 | Reset App State скидає кнопки товарів | Negative, **known-bug** BUG-UI-02 |
| TC-CHK-001 | Повний чекаут 3 товарів: Item total, Tax 8%, Total, підтвердження, порожній кошик | Positive, smoke |
| TC-CHK-002 | Валідація полів First Name → Last Name → Postal Code по черзі | Negative / граничний |
| TC-CHK-003 | Чекаут з порожнім кошиком має блокуватись | Negative, **known-bug** BUG-UI-01 |

### API — restful-booker (8 тестів: 5 проходять, 3 — known-bug)

| ID | Сценарій | Тип |
|---|---|---|
| TC-BKG-001 | **Флоу:** токен → створення → GET → пошук за firstname → PUT → GET → DELETE → GET 404 → немає в пошуку | Positive, smoke |
| TC-BKG-002 | PATCH змінює лише передані поля | Positive |
| TC-BKN-001 | `/auth` з неправильним паролем — `{"reason":"Bad credentials"}`, токена немає | Negative, smoke |
| TC-BKN-002 | PUT без токена — 403 Forbidden, бронювання не змінилось | Negative |
| TC-BKN-003 | DELETE з невалідним токеном — 403 Forbidden, бронювання існує | Negative |
| TC-BKN-004 | `/auth` з неправильним паролем має повертати 401 | Negative, **known-bug** BUG-API-01 |
| TC-BKN-005 | POST без обов'язкових полів має повертати 400 | Negative, **known-bug** BUG-API-02 |
| TC-BKN-006 | POST з checkout раніше за checkin має відхилятись | Negative, **known-bug** BUG-API-03 |

Як працюють **known-bug** тести: тест перевіряє *правильну* поведінку і позначений `test.fail(true, "BUG-…")`. Поки баг є — тест «очікувано падає» і прогін зелений; щойно баг виправлять, Playwright позначить тест як unexpected pass, і його треба буде розблокувати. Для кожного такого тесту перевірено, що він падає саме на бізнес-асерті, а не через локатор.

Тестові дані: кожен UI-тест має свій контекст браузера і логіниться заново; ім'я бронювання унікальне, дати відносно сьогодні, всі створені бронювання видаляються фікстурою `trackBookingForCleanup` після тесту.

## Що свідомо не покрито

- Інші користувачі saucedemo (`problem_user`, `performance_glitch_user`, `error_user`, `visual_user`) — завдання про `standard_user`; ці акаунти існують саме щоб демонструвати баги, це окремий обсяг.
- Інші браузери і мобільний viewport — лише Chromium, щоб CI був швидким. Додається одним проектом у `playwright.config.ts`.
- Візуальні (скриншот-порівняння) і a11y перевірки, сторінка деталей товару, посилання About і соцмережі, сортування A→Z і Price (high to low) окремими тестами (A→Z перевіряється як дефолт у TC-CAT-001).
- API: фільтри `GET /booking` за датами, Basic-авторизація для PUT/PATCH (використовується cookie-токен), `/ping`, навантаження. Баги BUG-API-04…06 задокументовані, але не автоматизовані — три known-bug тести вже демонструють підхід.
- Ізоляція даних API обмежена: сервіс спільний для всіх, тому тести не роблять припущень про загальну кількість бронювань і шукають лише свої.

## Знайдені баги

### BUG-UI-01 — Замовлення можна оформити з порожнім кошиком
**Severity:** Major · **Автотест:** TC-CHK-003

**Кроки:**
1. Увійти як `standard_user` / `secret_sauce`.
2. Не додаючи товарів, натиснути іконку кошика.
3. Натиснути **Checkout**.
4. Заповнити First Name, Last Name, Postal Code, натиснути **Continue**.
5. Натиснути **Finish**.

**Очікуваний результат:** на кроці 3 кнопка Checkout неактивна або показує помилку «кошик порожній»; оформити замовлення неможливо.
**Фактичний результат:** відкривається `checkout-step-one.html`, далі Overview з `Item total: $0`, після Finish — `checkout-complete.html` з «Thank you for your order!».

### BUG-UI-02 — Reset App State не скидає кнопки «Remove» на сторінці товарів
**Severity:** Minor · **Автотест:** TC-CRT-002

**Кроки:**
1. Увійти як `standard_user`.
2. Натиснути **Add to cart** у «Sauce Labs Backpack».
3. Відкрити бокове меню → **Reset App State**.

**Очікуваний результат:** бейдж кошика зникає, кнопка товару повертається до **Add to cart**.
**Фактичний результат:** бейдж зникає, але кнопка лишається **Remove** до перезавантаження сторінки; стан UI не відповідає вмісту кошика.

### BUG-UI-03 — Поле Postal Code приймає будь-яке значення
**Severity:** Minor · **Автотест:** ні

**Кроки:** додати товар → Checkout → First Name `A`, Last Name `B`, Postal Code `1` → Continue.
**Очікуваний результат:** валідація формату поштового індексу.
**Фактичний результат:** перехід на Overview; перевіряється лише, що поле не порожнє.

### BUG-API-01 — `POST /auth` з неправильними обліковими даними повертає 200 OK
**Severity:** Minor · **Автотест:** TC-BKN-004

**Кроки:**
```bash
curl -i -X POST https://restful-booker.herokuapp.com/auth \
  -H 'Content-Type: application/json' -d '{"username":"admin","password":"wrong"}'
```
**Очікуваний результат:** `401 Unauthorized`.
**Фактичний результат:** `200 OK`, тіло `{"reason":"Bad credentials"}`. Клієнт не може відрізнити помилку від успіху за статусом.

### BUG-API-02 — `POST /booking` без обов'язкових полів повертає 500
**Severity:** Major · **Автотест:** TC-BKN-005

**Кроки:**
```bash
curl -i -X POST https://restful-booker.herokuapp.com/booking \
  -H 'Content-Type: application/json' -H 'Accept: application/json' -d '{"firstname":"Jim"}'
```
**Очікуваний результат:** `400 Bad Request` з переліком відсутніх полів.
**Фактичний результат:** `500 Internal Server Error`, тіло `Internal Server Error`.

### BUG-API-03 — Приймається бронювання з checkout раніше за checkin
**Severity:** Major · **Автотест:** TC-BKN-006

**Кроки:** `POST /booking` з `"bookingdates":{"checkin":"2026-12-12","checkout":"2026-12-10"}` і рештою валідних полів.
**Очікуваний результат:** `400 Bad Request`.
**Фактичний результат:** `200 OK`, бронювання створене з некоректним періодом.

### BUG-API-04 — Нечислове `totalprice` мовчки зберігається як `null`
**Severity:** Major · **Автотест:** ні

**Кроки:** `POST /booking` з `"totalprice":"abc"`.
**Очікуваний результат:** `400 Bad Request`.
**Фактичний результат:** `200 OK`, у відповіді `"totalprice":null`.

### BUG-API-05 — Невалідна дата зберігається як `0NaN-aN-aN`
**Severity:** Major · **Автотест:** ні

**Кроки:** `POST /booking` з `"checkin":"bad"`.
**Очікуваний результат:** `400 Bad Request`.
**Фактичний результат:** `200 OK`, у відповіді `"checkin":"0NaN-aN-aN"`.

### BUG-API-06 — Некоректні статуси DELETE
**Severity:** Minor · **Автотест:** статус 201 зафіксовано в TC-BKG-001 як фактична поведінка; apidoc сам суперечливий — заголовок «Success 200», приклад відповіді `HTTP/1.1 201 Created`

**Кроки:** `DELETE /booking/{id}` з валідним токеном; повторити той самий DELETE.
**Очікуваний результат:** `200 OK` / `204 No Content`; повторний — `404 Not Found`.
**Фактичний результат:** `201 Created` з тілом `Created`; повторний — `405 Method Not Allowed`.

## CI

[`.github/workflows/tests.yml`](.github/workflows/tests.yml): запускається на кожен `push`, на `pull_request` і вручну (`workflow_dispatch`). Кроки: `npm ci` → `tsc --noEmit` → `playwright install --with-deps chromium` → UI + API тести. Артефакти завантажуються навіть при падінні:

- `playwright-report` — HTML-звіт (розпакувати і відкрити `index.html` або `npx playwright show-report <папка>`);
- `test-results` — JUnit XML, трейси, скриншоти і відео падінь.

У CI `retries: 1`, `forbidOnly: true`, 2 воркери.

## Бонус: тест-кейс → Playwright-тест

[`bonus/generate-test.mjs`](bonus/generate-test.mjs) — конвеєр «текст → тест → прогін»:

1. читає тест-кейс (`.md`, кроки + очікуваний результат);
2. збирає промпт: правила, `CLAUDE.md`, всі page objects, фікстури, тестові дані і приклад спеки;
3. викликає `claude -p --tools "" --output-format text` (Claude Code у headless-режимі, без інструментів — тільки генерація тексту);
4. витягує блок коду, пише `tests/generated/<name>.spec.ts` і копію сирого виходу в `bonus/results/<name>.raw.ts.txt`;
5. запускає згенерований тест (`--project=generated`) і зберігає лог у `bonus/results/<name>.run.log`.

```bash
node bonus/generate-test.mjs bonus/examples/tc-gen-01-sort-price-high-low.md bonus/examples/tc-gen-02-cancel-checkout.md bonus/examples/tc-gen-03-logout.md
npm run test:generated
```

Змінні: `CLAUDE_BIN` (шлях до `claude`, за замовчуванням з PATH), `CLAUDE_MODEL` (за замовчуванням `sonnet`), прапорець `--no-run` — лише згенерувати. Потрібен залогінений Claude Code (`claude` → `/login`) або `ANTHROPIC_API_KEY`.

Згенеровані тести не входять у `npm test` і CI — це демонстрація конвеєра, а не частина регресу.

**Стан:** генератор і три вхідні тест-кейси (`bonus/examples/`) написані, але повний прогін не виконано: `claude` CLI на машині розробки не був залогінений. Тому згенерованих тестів і результатів у репозиторії немає.
