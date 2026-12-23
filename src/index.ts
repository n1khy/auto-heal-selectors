export * from './types.js';
export * from './levenshtein.js';
export * from './tokenizer.js';
export * from './snapshot/dom_tree.js';
export * from './snapshot/buffer.js';
export * from './similarity/structural.js';
export * from './similarity/attribute.js';
export * from './similarity/text.js';
export * from './similarity/composite.js';
export * from './strategies/base.js';
export * from './strategies/id_healer.js';
export * from './strategies/text_healer.js';
export * from './strategies/aria_healer.js';
export * from './strategies/hierarchy_healer.js';
export * from './strategies/proximity_healer.js';
export * from './engine/confidence.js';
export * from './engine/pipeline.js';
export * from './patcher/diff.js';
export * from './patcher/file_scanner.js';
export * from './patcher/ast_rewriter.js';
export * from './storage/healer_store.js';
export * from './reporters/json_reporter.js';
export * from './reporters/markdown_reporter.js';
export * from './reporters/html_reporter.js';
export * from './adapters/playwright.js';
export * from './adapters/puppeteer.js';
export * from './visual/box.js';
export * from './visual/dom_matrix.js';
export * from './telemetry/events.js';
export * from './telemetry/emitter.js';
export * from './config/loader.js';
export * from './cli/commands.js';
export * from './benchmarks/healing_bench.js';

import { PlaywrightAdapter } from './adapters/playwright.js';
import { HealerOptions } from './types.js';
import { tokenizeSelector } from './tokenizer.js';

export function extractSemanticTokens(selector: string) {
  const t = tokenizeSelector(selector);
  return {
    id: t.id,
    text: t.text,
    role: t.role,
    classes: t.classes
  };
}

export async function withHealer(context: any, options: HealerOptions = {}) {
  const adapter = new PlaywrightAdapter(options);
  return new Proxy(context, {
    get(target, prop, receiver) {
      if (prop === 'newPage') {
        return async (...args: any[]) => {
          const page = await target.newPage(...args);
          return adapter.wrapPage(page);
        };
      }
      return Reflect.get(target, prop, receiver);
    }
  });
}

export function setupPageProxy(page: any, options: HealerOptions = {}) {
  const adapter = new PlaywrightAdapter(options);
  return adapter.wrapPage(page);
}

export function setupLocatorProxy(page: any, originalLocator: any, selector: string, options: HealerOptions = {}) {
  const adapter = new PlaywrightAdapter(options);
  return adapter.wrapLocator(page, originalLocator, selector);
}
