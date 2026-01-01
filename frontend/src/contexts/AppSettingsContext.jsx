import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "thinkboard-app-settings";

const defaultSettings = {
  speechEnabled: true,
  speechLanguage: "en-US",
  speechVoiceURI: "",
  speechRate: 1,
  speechPitch: 1,
};

const AppSettingsContext = createContext({
  settings: defaultSettings,
  availableVoices: [],
  selectedVoice: null,
  isSpeechSupported: false,
  updateSettings: () => {},
  previewVoice: () => {},
  refreshVoices: () => {},
});

const getInitialSettings = () => {
  if (typeof window === "undefined") {
    return defaultSettings;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return {
        ...defaultSettings,
        ...JSON.parse(stored),
      };
    }
  } catch (error) {
    console.warn("Failed to parse stored settings, using defaults.", error);
  }

  return defaultSettings;
};

export const AppSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(getInitialSettings);
  const [availableVoices, setAvailableVoices] = useState([]);

  const isSpeechSupported =
    typeof window !== "undefined" && typeof window.speechSynthesis !== "undefined";

  const sortedVoices = useMemo(() => {
    return [...availableVoices].sort((a, b) => a.name.localeCompare(b.name));
  }, [availableVoices]);

  const selectedVoice = useMemo(() => {
    return sortedVoices.find((voice) => voice.voiceURI === settings.speechVoiceURI) || null;
  }, [sortedVoices, settings.speechVoiceURI]);

  const loadVoices = useCallback(() => {
    if (!isSpeechSupported) return;
    const voices = window.speechSynthesis.getVoices();
    setAvailableVoices(voices);
  }, [isSpeechSupported]);

  useEffect(() => {
    if (!isSpeechSupported) return;

    loadVoices();
    const synth = window.speechSynthesis;

    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", loadVoices);
      return () => synth.removeEventListener("voiceschanged", loadVoices);
    }

    synth.onvoiceschanged = loadVoices;

    return () => {
      synth.onvoiceschanged = null;
    };
  }, [isSpeechSupported, loadVoices]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.warn("Failed to persist settings.", error);
    }
  }, [settings]);

  useEffect(() => {
    if (!sortedVoices.length) return;

    const { speechLanguage, speechVoiceURI } = settings;
    const voiceMatchesLanguage = (voice) =>
      voice.lang.toLowerCase().startsWith(speechLanguage.toLowerCase());

    const matchingVoices = sortedVoices.filter(voiceMatchesLanguage);
    const fallbackVoice = matchingVoices[0] || sortedVoices[0];

    const currentVoice = sortedVoices.find((voice) => voice.voiceURI === speechVoiceURI);
    const needsPatch =
      (!currentVoice && fallbackVoice) ||
      (currentVoice && speechLanguage && !voiceMatchesLanguage(currentVoice));

    if (needsPatch && fallbackVoice && fallbackVoice.voiceURI !== speechVoiceURI) {
      setSettings((prev) => ({
        ...prev,
        speechVoiceURI: fallbackVoice.voiceURI,
      }));
    }
  }, [settings, sortedVoices]);

  const updateSettings = useCallback((nextSettings) => {
    setSettings((prev) => ({
      ...prev,
      ...nextSettings,
    }));
  }, []);

  const refreshVoices = useCallback(() => {
    loadVoices();
  }, [loadVoices]);

  const previewVoice = useCallback(
    (text = "This is how your todos will sound.") => {
      if (!isSpeechSupported) return;

      const { speechLanguage, speechRate, speechPitch } = settings;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = speechLanguage;
      utterance.rate = speechRate;
      utterance.pitch = speechPitch;

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    },
    [isSpeechSupported, selectedVoice, settings]
  );

  const value = useMemo(
    () => ({
      settings,
      availableVoices: sortedVoices,
      selectedVoice,
      isSpeechSupported,
      updateSettings,
      previewVoice,
      refreshVoices,
    }),
    [
      settings,
      sortedVoices,
      selectedVoice,
      isSpeechSupported,
      updateSettings,
      previewVoice,
      refreshVoices,
    ]
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
};

export const useAppSettings = () => useContext(AppSettingsContext);

export default AppSettingsContext;



