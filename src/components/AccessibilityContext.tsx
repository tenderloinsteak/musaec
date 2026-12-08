"use client";

import { Volume2, VolumeX } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

type Accessibility = {
  language: "ko" | "en"; setLanguage: (language: "ko" | "en") => void;
  large: boolean; setLarge: (value: boolean) => void;
  speaking: string | null; speak: (id: string, value: string) => void; stop: () => void;
};
const Context = createContext<Accessibility | null>(null);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<"ko" | "en">("ko");
  const setLanguage = useCallback((value: "ko" | "en") => { setLanguageState(value); localStorage.setItem("musaec-language", value); }, []);
  const [large, setLarge] = useState(false);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(null);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.a11y = large ? "large" : "default";
  }, [large]);

  function speak(id: string, value: string) {
    if (!("speechSynthesis" in window)) {
      setAnnouncement("이 브라우저에서는 읽어주기를 사용할 수 없어요.");
      return;
    }
    if (speaking === id) {
      stop();
      return;
    }
    stop();
    setAnnouncement("");
    const utterance = new SpeechSynthesisUtterance(value);
    utterance.lang = "ko-KR";
    const voice = window.speechSynthesis.getVoices().find(voice => /^ko(?:-|$)/i.test(voice.lang));
    if (voice) utterance.voice = voice;
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(current => current === id ? null : current);
    utterance.onerror = (event) => {
      setSpeaking(current => current === id ? null : current);
      if (event.error !== "canceled" && event.error !== "interrupted") setAnnouncement("한국어 음성을 재생할 수 없어요. 기기의 음성 설정을 확인해 주세요.");
    };
    setSpeaking(id);
    window.speechSynthesis.speak(utterance);
  }
  return <Context.Provider value={{ language, setLanguage, large, setLarge, speaking, speak, stop }}>
    {children}<span className="speech-status" role="status">{announcement}</span>
  </Context.Provider>;
}

export function useLanguage() {
  const { language, setLanguage } = useAccessibility();
  return { language, setLanguage, isEnglish: language === "en" };
}

export function useAccessibility() {
  const value = useContext(Context);
  if (!value) throw new Error("AccessibilityProvider is required");
  return value;
}

export function SpeakButton({ id, text, label }: { id: string; text: string; label: string }) {
  const { speaking, speak } = useAccessibility();
  const active = speaking === id;
  return <button type="button" className="button quiet small" aria-pressed={active} onClick={() => speak(id, text)}>
    {active ? <VolumeX size={17} /> : <Volume2 size={17} />}{active ? "읽기 중지" : label}
  </button>;
}
