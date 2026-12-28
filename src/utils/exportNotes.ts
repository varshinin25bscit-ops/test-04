import type { Passage, SummaryDraftRecord, TextHighlight } from '../types';

export function buildPassageNotesMarkdown(
  passage: Passage,
  highlights: TextHighlight[],
  summary?: SummaryDraftRecord
): string {
  const lines: string[] = [
    `# ${passage.title}`,
    `> ${passage.subtitle}`,
    '',
    `- **Category:** ${passage.category}`,
    `- **Difficulty:** ${passage.difficulty} (${passage.cefr})`,
    `- **Author:** ${passage.author}`,
    '',
  ];

  if (summary && (summary.summaryText.trim() || summary.reflectionTakeaway.trim())) {
    lines.push('## Active Recall & Summary');
    if (summary.summaryText.trim()) {
      lines.push(summary.summaryText.trim(), '');
    }
    if (summary.reflectionTakeaway.trim()) {
      lines.push(`- **Key Takeaway:** ${summary.reflectionTakeaway.trim()}`);
    }
    if (summary.reflectionQuestion.trim()) {
      lines.push(`- **Open Question:** ${summary.reflectionQuestion.trim()}`);
    }
    lines.push('');
  }

  lines.push('## Highlights & Margin Notes');
  if (highlights.length === 0) {
    lines.push('_No highlights recorded yet._');
  } else {
    highlights.forEach((h, idx) => {
      lines.push(
        `### ${idx + 1}. Paragraph ${h.paragraphIndex + 1} (${h.color})`,
        `> "${h.selectedText}"`,
        h.note.trim() ? `**Note:** ${h.note.trim()}` : '_No margin note added._',
        ''
      );
    });
  }

  return lines.join('\n');
}

export function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
