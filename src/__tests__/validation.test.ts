import { describe, expect, it } from 'vitest';
import {
  sanitizeText,
  validatePassageInput,
  validateQuestionInput,
} from '../utils/validation';

describe('Input sanitization and validation helpers', () => {
  it('strips unsafe angle brackets and null bytes', () => {
    expect(sanitizeText('  <script>Hello</script>\u0000  ')).toBe(
      'scriptHello/script'
    );
  });

  it('validates reading passage input', () => {
    expect(validatePassageInput({ title: 'Hi', body: 'too short' }).valid).toBe(
      false
    );
    expect(
      validatePassageInput({
        title: 'Clear Reading',
        body: 'One two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen.',
      }).valid
    ).toBe(true);
  });

  it('validates 4-option comprehension questions', () => {
    expect(
      validateQuestionInput({
        prompt: 'What is the main idea?',
        options: ['A', 'B', 'C', ''],
        correctIndex: 0,
      }).valid
    ).toBe(false);

    expect(
      validateQuestionInput({
        prompt: 'What is the main idea?',
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctIndex: 2,
      }).valid
    ).toBe(true);
  });
});
