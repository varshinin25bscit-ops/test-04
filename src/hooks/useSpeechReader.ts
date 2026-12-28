import { useCallback, useEffect, useRef, useState } from 'react';

export function useSpeechReader() {
  const [isSupported] = useState<boolean>(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeParagraphIndex, setActiveParagraphIndex] = useState<number | null>(null);
  const [rate, setRate] = useState<number>(1);
  const cancelledRef = useRef(false);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActiveParagraphIndex(null);
  }, []);

  const speakWord = useCallback((word: string, customRate = 0.95) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.rate = customRate;
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  }, []);

  const speakParagraphs = useCallback(
    (paragraphs: string[], startIndex = 0, customRate = rate) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      cancelledRef.current = false;

      const speakAt = (idx: number) => {
        if (cancelledRef.current || idx >= paragraphs.length) {
          setIsSpeaking(false);
          setActiveParagraphIndex(null);
          return;
        }
        setIsSpeaking(true);
        setActiveParagraphIndex(idx);
        const utterance = new SpeechSynthesisUtterance(paragraphs[idx]);
        utterance.rate = customRate;
        utterance.lang = 'en-US';
        utterance.onend = () => {
          if (!cancelledRef.current) {
            speakAt(idx + 1);
          }
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          setActiveParagraphIndex(null);
        };
        window.speechSynthesis.speak(utterance);
      };

      speakAt(startIndex);
    },
    [rate]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    isSupported,
    isSpeaking,
    activeParagraphIndex,
    rate,
    setRate,
    speakWord,
    speakParagraphs,
    stop,
  };
}
