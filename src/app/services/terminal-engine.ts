import {Injectable} from '@angular/core';
import {TerminalCommandRule} from '../models/devops.model';

export interface TerminalExecutionResult {
  output: string;
  isError: boolean;
  clear?: boolean;
  matchedObjectiveId?: string;
}

@Injectable({providedIn: 'root'})
export class TerminalEngine {
  execute(
    rawInput: string,
    rules: TerminalCommandRule[],
    virtualFiles: Record<string, string>,
    availableHints: string[],
  ): TerminalExecutionResult {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      return {output: '', isError: false};
    }

    if (trimmed === 'clear' || trimmed === 'cls') {
      return {output: '', isError: false, clear: true};
    }

    if (trimmed === 'help' || trimmed === '?') {
      const hintLines = availableHints.map((h) => `  $ ${h}`).join('\n');
      return {
        output: `Built-in commands: ls, cat <file>, clear, help\nLab commands:\n${hintLines}`,
        isError: false,
      };
    }

    if (trimmed === 'ls' || trimmed === 'ls -la' || trimmed === 'ls -l') {
      const fileKeys = Object.keys(virtualFiles);
      return {
        output:
          fileKeys.length > 0
            ? fileKeys.join('   ')
            : '(no local config files in working directory)',
        isError: false,
      };
    }

    if (trimmed.startsWith('cat ')) {
      const target = trimmed.slice(4).trim();
      const matchedFileKey = Object.keys(virtualFiles).find(
        (k) => k === target || k.endsWith('/' + target),
      );
      if (matchedFileKey) {
        const catRule = rules.find((r) =>
          r.match.some((m) => m === trimmed || m.startsWith('cat ')),
        );
        return {
          output: virtualFiles[matchedFileKey],
          isError: false,
          matchedObjectiveId: catRule?.marksObjective,
        };
      }
      return {
        output: `cat: ${target}: No such file or directory`,
        isError: true,
      };
    }

    // Check piped commands by inspecting base command before '|'
    const [basePart, pipePart] = trimmed.split('|').map((s) => s.trim());
    const normalizedInput = trimmed.toLowerCase();
    const normalizedBase = basePart.toLowerCase();

    // Sort rules by longest match string first for deterministic specificity
    const sortedRules = [...rules].sort((a, b) => {
      const maxA = Math.max(...a.match.map((m) => m.length));
      const maxB = Math.max(...b.match.map((m) => m.length));
      return maxB - maxA;
    });

    for (const rule of sortedRules) {
      const isHit = rule.match.some((pattern) => {
        const p = pattern.toLowerCase();
        return (
          normalizedInput === p ||
          normalizedInput.startsWith(p + ' ') ||
          normalizedBase === p ||
          normalizedBase.startsWith(p + ' ')
        );
      });

      if (isHit) {
        let finalOutput = rule.output;
        if (pipePart) {
          finalOutput = this.applySimplePipe(finalOutput, pipePart);
        }
        return {
          output: finalOutput,
          isError: Boolean(rule.isError),
          matchedObjectiveId: rule.marksObjective,
        };
      }
    }

    const suggestion =
      availableHints.length > 0 ? `\nTry: ${availableHints[0]}` : '';
    return {
      output: `bash: command not recognized in this sandbox (${trimmed}). Type "help" for valid lab commands.${suggestion}`,
      isError: true,
    };
  }

  private applySimplePipe(output: string, pipeCmd: string): string {
    const lines = output.split('\n');
    if (pipeCmd.startsWith('head')) {
      const match = pipeCmd.match(/-n\s*(\d+)/);
      const count = match ? Number(match[1]) : 10;
      return lines.slice(0, count).join('\n');
    }
    if (pipeCmd.startsWith('tail')) {
      const match = pipeCmd.match(/-n\s*(\d+)/);
      const count = match ? Number(match[1]) : 10;
      return lines.slice(-count).join('\n');
    }
    if (pipeCmd.startsWith('grep ')) {
      const term = pipeCmd
        .slice(5)
        .replace(/^-i\s+/, '')
        .replace(/["']/g, '')
        .trim()
        .toLowerCase();
      const filtered = lines.filter((l) => l.toLowerCase().includes(term));
      return filtered.length > 0 ? filtered.join('\n') : '(no matching lines)';
    }
    return output;
  }
}
