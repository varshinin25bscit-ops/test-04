export function sanitizeText(input: string, maxLength = 5000): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/\u0000/g, '')
    .trim()
    .slice(0, maxLength);
}

export function validatePassageInput(input: {
  title: string;
  body: string;
}): { valid: boolean; error?: string } {
  const title = sanitizeText(input.title, 200);
  if (title.length < 3) {
    return { valid: false, error: 'Passage title must be at least 3 characters.' };
  }
  const words = sanitizeText(input.body, 25000)
    .split(/\s+/)
    .filter(Boolean);
  if (words.length < 15) {
    return {
      valid: false,
      error: 'Please provide at least 15 words of reading content.',
    };
  }
  return { valid: true };
}

export function validateQuestionInput(input: {
  prompt: string;
  options: string[];
  correctIndex: number;
}): { valid: boolean; error?: string } {
  if (sanitizeText(input.prompt, 500).length < 6) {
    return { valid: false, error: 'Question prompt must be at least 6 characters.' };
  }
  if (input.options.length !== 4 || input.options.some((o) => !sanitizeText(o, 300))) {
    return {
      valid: false,
      error: 'All four answer options (A–D) are required.',
    };
  }
  if (input.correctIndex < 0 || input.correctIndex > 3) {
    return { valid: false, error: 'Please select a valid correct answer option.' };
  }
  return { valid: true };
}
