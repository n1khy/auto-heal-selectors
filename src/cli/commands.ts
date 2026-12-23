import * as fs from 'fs';
import { HealerStore } from '../storage/healer_store.js';
import { generateMarkdownReport } from '../reporters/markdown_reporter.js';
import { generateHTMLReport } from '../reporters/html_reporter.js';
import { generateJSONReport } from '../reporters/json_reporter.js';
import { SourceCodeRewriter } from '../patcher/ast_rewriter.js';

export class CLICommands {
  public static report(format: 'markdown' | 'html' | 'json' = 'markdown', dir: string = '.healer'): string {
    const store = new HealerStore(dir);
    const events = store.getAllEvents();

    if (format === 'html') return generateHTMLReport(events);
    if (format === 'json') return generateJSONReport(events);
    return generateMarkdownReport(events);
  }

  public static clean(dir: string = '.healer'): boolean {
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
      return true;
    }
    return false;
  }

  public static patch(testFilePath: string, originalSelector: string, healedSelector: string): boolean {
    return SourceCodeRewriter.patchFile(testFilePath, originalSelector, healedSelector);
  }
}
