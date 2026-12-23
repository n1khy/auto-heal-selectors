# auto-heal-selectors

Zero-dependency semantic DOM selector healer for Playwright and Puppeteer.

When a locator fails, `auto-heal-selectors` tokenizes the selector, generates candidate replacements across five strategies, scores them with confidence and ambiguity checks, and records healing events with optional source patches and reports.

## Install

```bash
npm install auto-heal-selectors
```

## Build & Test

```bash
npm run build   # compiles src/ to dist/ with declarations
npm test        # runs Vitest suite (17 files, 49 tests)
```

## Usage

### Playwright

```typescript
import { withHealer } from 'auto-heal-selectors';

const context = await withHealer(await browser.newContext(), {
  autoPatch: true,
  confidenceThreshold: 0.75,
});

const page = await context.newPage();
await page.goto('https://shop.example.com');
await page.locator('#checkout-btn_99a812').click();
```

You can also wrap a single page or locator with `setupPageProxy(page, options)`, `setupLocatorProxy(page, locator, selector, options)`, or `new PlaywrightAdapter(options)`. For Puppeteer, use `new PuppeteerAdapter(options)`.

### Healing Pipeline

```typescript
import { HealingPipeline, tokenizeSelector, extractSemanticTokens } from 'auto-heal-selectors';

const tokens = tokenizeSelector('button#submit_a9f812.primary[aria-label="Submit"]');
const semantic = extractSemanticTokens('button#submit_a9f812');

const pipeline = new HealingPipeline({ confidenceThreshold: 0.75 });
const winner = await pipeline.evaluate('button#submit_a9f812', async (selector) => {
  const count = await page.locator(selector).count();
  return { count };
});
```

Built-in strategies (exported from `src/index.ts`):
- `DynamicIdHealerStrategy`
- `SemanticTextHealerStrategy`
- `AriaRoleHealerStrategy`
- `HierarchyAnchorHealerStrategy`
- `SpatialProximityHealerStrategy`

Extend `BaseHealStrategy` to add custom strategies. Candidate scoring is handled by `ConfidenceEvaluator` along with similarity helpers (`levenshteinDistance`, `normalizedSimilarity`, `calculatePathSimilarity`, `calculateAttributeSimilarity`, `fuzzyAttributeMatch`, `calculateTextSimilarity`, `calculateCompositeSimilarity`, `DEFAULT_WEIGHTS`).

### Storage, Reports & Patching

- **Storage & config**: `HealerStore`, `ConfigLoader`, `DEFAULT_CONFIG`
- **Telemetry**: `TelemetryEmitter`, `TelemetryEventFactory`
- **Reporters**: `generateJSONReport`, `generateMarkdownReport`, `generateHTMLReport`
- **Patching**: `TestFileScanner`, `SourceCodeRewriter`, `generateUnifiedDiff`
- **DOM & geometry helpers**: `DOMTreeSnapshot`, `SnapshotRingBuffer`, `BoundingBoxMath`, `DOMMatrixResolver`
- **Micro-benchmark**: `runMicroBenchmark`

## CLI

```bash
# Generate a report from .healer/
npx auto-heal report --format markdown
npx auto-heal report --format json
npx auto-heal report --format html

# Rewrite a selector in a test file
npx auto-heal patch tests/checkout.spec.ts '#submit_btn_a9f812' 'role=button[name="Submit"]'

# Remove .healer/ artifacts
npx auto-heal clean
```

## License

Licensed under the [Apache License, Version 2.0](LICENSE). See [NOTICE](NOTICE) for attribution.
