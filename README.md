cat << 'EOF' > README.md
# billing-checkout-playwright-ts

End-to-end Playwright TypeScript test automation framework validating e-commerce billing math, tax rounding precision, runtime API contracts, checkout flows against [SauceDemo](https://www.saucedemo.com).

**Status:** Active (17 Playwright tests passing in CI)

## Target Testing Scope - [SauceDemo](https://www.saucedemo.com)

| Route | Page Module | Verified Functionality |
| :--- | :--- | :--- |
| `/` | `LoginPage.ts` | Standard user login, locked-out user rejection, required credential validation |
| `/inventory.html` | `InventoryPage.ts` | Product catalog price parsing, multi-item selection, cart counter updates |
| `/cart.html` | `CartPage.ts` | Cart item count checks alongside direct empty-cart boundary progression |
| `/checkout-step-one.html` | `CheckoutPage.ts` | Customer form validation (`First Name`, `Last Name`, `Postal Code`) with error recovery |
| `/checkout-step-two.html` | `CheckoutPage.ts` | Item subtotal aggregation, 8 percent tax calculation, final order confirmation |

## Architecture with Directory Layout

![Test Coverage Map](docs/test-coverage-map.jpg)

```text
billing-checkout-playwright-ts/
├── .github/workflows/
│   └── playwright.yml                 # CI pipeline running Prettier, TypeScript, ESLint, Playwright
├── docs/
│   └── test-coverage-map.jpg          # Visual test coverage diagram synchronized with main branch
├── fixtures/
│   └── base.fixture.ts                # Custom dependency injection, telemetry blocking, session reuse
├── pages/
│   ├── LoginPage.ts                   # Authentication selectors with login actions
│   ├── InventoryPage.ts               # Product catalog selection with cart badge checks
│   ├── CartPage.ts                    # Cart item verification with checkout navigation
│   └── CheckoutPage.ts                # Customer form, billing summary extraction, order completion
├── schemas/
│   └── billing.schema.ts              # Zod runtime validation schemas with inferred TypeScript types
├── tests/
│   ├── auth.setup.ts                  # One-time login setup persisting storageState session
│   ├── auth.spec.ts                   # Isolated positive alongside negative authentication suites
│   ├── checkout.spec.ts               # End-to-end checkout flow with 8 percent tax calculation checks
│   ├── atomic/
│   │   ├── billing-math.spec.ts       # Floating-point drift, half-cent rounding, currency parser checks
│   │   └── checkout-boundary.spec.ts  # Empty cart progression alongside validation error recovery
│   └── contract/
│       └── billing-contract.spec.ts   # Zod runtime contract checks for billing payloads with mocked APIs
├── utils/
│   └── billingCalculator.ts           # Deterministic currency rounding, tax math, price string parsing
├── playwright.config.ts               # Setup project dependency, headless config, trace/screenshot settings
└── tsconfig.json                      # Strict TypeScript compiler configuration
```

## Verification Layers (17 Specs)

| Layer | Target Suite | Focus Areas |
| :--- | :--- | :--- |
| **Session Setup** | `tests/auth.setup.ts` | Authenticates once and persists browser cookies to `playwright/.auth/user.json` |
| **Authentication** | `tests/auth.spec.ts` | Valid credentials, locked-out account handling, required field validation |
| **End-to-End Billing** | `tests/checkout.spec.ts` | Multi-item cart totals, exact 8 percent tax rounding, order confirmation |
| **Atomic Math with UI** | `tests/atomic/*.spec.ts` | Binary floating-point precision (`0.1 + 0.2`), half-cent rounding, empty cart flow |
| **Runtime Contracts** | `tests/contract/*.spec.ts` | Zod schema validation for billing objects, customer forms, mocked JSON API responses |

## Engineering Highlights

* **Zero-Drift Currency Math:** isolates financial rounding (`Math.round((value + Number.EPSILON) * 100) / 100`) inside `utils/billingCalculator.ts` to prevent IEEE 754 floating-point errors;
* **Runtime Contract Guard:** combines Playwright HTTP status assertions with single-call `Zod` schema parsing (`schemas/billing.schema.ts`) to catch stringified numbers or missing fields;
* **Fast Session Reuse:** persists authenticated state once via `setup` project and injects pre-authenticated pages via `authenticatedPage` fixture while keeping guest login tests isolated;
* **Network Resilience:** auto-registered `networkGuard` fixture aborts third-party telemetry (`backtrace.io`, `google-analytics.com`) via `page.route` to eliminate external flakiness;
* **Strict Static Quality Gate:** enforces Prettier formatting, `tsc --noEmit` strict typechecking, ESLint rules prior to browser execution.

## Local Setup with Execution

1. **Install dependencies:**

   ```bash
   npm ci
   ```

2. **Configure environment variables:**

   ```bash
   cp .env.example .env
   ```

3. **Run static checks alongside Playwright suite:**

   ```bash
   npm run format:check && npm run typecheck && npm run lint && npm test
   ```

4. **Open HTML execution report:**

   ```bash
   npx playwright show-report
   ```

## Related Portfolio Repositories

* [QA Hunter Documentation Wiki](https://github.com/irybrepo/QA-Hunter/wiki): quality objectives, SDLC workflows, test strategy, coverage maps;
* [QA Automation Portfolio](https://github.com/irybrepo?tab=repositories): multi-stack Playwright, REST API, Docker, k6 performance automation showcase.
