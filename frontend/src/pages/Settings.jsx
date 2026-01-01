import { useMemo, useState } from "react";
import { RefreshCw, Volume2 } from "lucide-react";
import toast from "react-hot-toast";

import { Navbar } from "../components";
import { useAppSettings } from "../contexts/AppSettingsContext.jsx";

const Settings = () => {
  const {
    settings,
    updateSettings,
    availableVoices,
    selectedVoice,
    isSpeechSupported,
    previewVoice,
    refreshVoices,
  } = useAppSettings();
  const [isPreviewing, setIsPreviewing] = useState(false);

  const languageOptions = useMemo(() => {
    const langs = new Map();
    availableVoices.forEach((voice) => {
      if (!langs.has(voice.lang)) {
        langs.set(voice.lang, {
          value: voice.lang,
          label: voice.lang,
        });
      }
    });
    return Array.from(langs.values()).sort((a, b) =>
      a.value.localeCompare(b.value, undefined, { sensitivity: "base" })
    );
  }, [availableVoices]);

  const voicesForLanguage = useMemo(() => {
    if (!settings.speechLanguage) {
      return availableVoices;
    }

    const lower = settings.speechLanguage.toLowerCase();
    const filtered = availableVoices.filter((voice) =>
      voice.lang.toLowerCase().startsWith(lower)
    );

    return filtered.length ? filtered : availableVoices;
  }, [availableVoices, settings.speechLanguage]);

  const handlePreview = () => {
    if (!isSpeechSupported) {
      toast.error("Speech synthesis is not supported in this browser.");
      return;
    }
    if (!settings.speechEnabled) {
      toast("Enable speech to preview voices.");
      return;
    }

    setIsPreviewing(true);
    previewVoice("Hi there! This is how ThinkBoard will read your todos.");
    setTimeout(() => setIsPreviewing(false), 2500);
  };

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary/70 font-semibold mb-2">
            Preferences
          </p>
          <h1 className="text-4xl font-bold text-base-content">App settings</h1>
          <p className="mt-2 text-base-content/70">
            Customize ThinkBoard to match how you work. Speech settings apply to the
            Listen button on each todo card.
          </p>
        </div>

        <div className="card bg-base-100 shadow-lg border border-base-content/10">
          <div className="card-body space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="card-title">Speech output</h2>
                <p className="text-sm text-base-content/70">
                  Choose the voice, language, and tone used for text-to-speech.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <span>Enable speech</span>
                  <input
                    type="checkbox"
                    className="toggle toggle-primary"
                    checked={settings.speechEnabled}
                    onChange={(event) =>
                      updateSettings({ speechEnabled: event.target.checked })
                    }
                  />
                </label>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm gap-2"
                  onClick={refreshVoices}
                  disabled={!isSpeechSupported}
                >
                  <RefreshCw className="size-4" />
                  Refresh voices
                </button>
              </div>
            </div>

            {!isSpeechSupported && (
              <div className="alert alert-warning">
                SpeechSynthesis is not available in this browser. Try Chrome, Edge, or Safari.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <label className="form-control w-full">
                <span className="label-text font-semibold">Language</span>
                <select
                  className="select select-bordered"
                  value={settings.speechLanguage}
                  onChange={(event) =>
                    updateSettings({
                      speechLanguage: event.target.value,
                      speechVoiceURI: "",
                    })
                  }
                  disabled={!isSpeechSupported || !languageOptions.length}
                >
                  {languageOptions.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
                {!languageOptions.length && (
                  <span className="label-text-alt text-warning">
                    No voices detected yet. Click refresh to retry.
                  </span>
                )}
              </label>

              <label className="form-control w-full">
                <span className="label-text font-semibold">Voice</span>
                <select
                  className="select select-bordered"
                  value={settings.speechVoiceURI}
                  onChange={(event) =>
                    updateSettings({ speechVoiceURI: event.target.value })
                  }
                  disabled={!isSpeechSupported || !voicesForLanguage.length}
                >
                  {voicesForLanguage.map((voice) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name} {voice.default ? "(Default)" : ""} — {voice.lang}
                    </option>
                  ))}
                </select>
                {!voicesForLanguage.length && (
                  <span className="label-text-alt text-warning">
                    No voices available for this language.
                  </span>
                )}
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <label className="form-control">
                <div className="label">
                  <span className="label-text font-semibold">Speaking rate</span>
                  <span className="label-text-alt">{settings.speechRate.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1.5}
                  step={0.1}
                  value={settings.speechRate}
                  onChange={(event) =>
                    updateSettings({ speechRate: parseFloat(event.target.value) })
                  }
                  className="range range-primary"
                  disabled={!isSpeechSupported || !settings.speechEnabled}
                />
                <div className="flex justify-between text-xs px-1">
                  <span>Slower</span>
                  <span>Default</span>
                  <span>Faster</span>
                </div>
              </label>

              <label className="form-control">
                <div className="label">
                  <span className="label-text font-semibold">Pitch</span>
                  <span className="label-text-alt">{settings.speechPitch.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1.5}
                  step={0.1}
                  value={settings.speechPitch}
                  onChange={(event) =>
                    updateSettings({ speechPitch: parseFloat(event.target.value) })
                  }
                  className="range range-secondary"
                  disabled={!isSpeechSupported || !settings.speechEnabled}
                />
                <div className="flex justify-between text-xs px-1">
                  <span>Low</span>
                  <span>Default</span>
                  <span>High</span>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="text-sm text-base-content/70">
                {selectedVoice ? (
                  <>
                    <p>
                      <span className="font-semibold">{selectedVoice.name}</span>{" "}
                      ({selectedVoice.lang})
                    </p>
                    <p>Rate {settings.speechRate.toFixed(1)}x · Pitch {settings.speechPitch.toFixed(1)}</p>
                  </>
                ) : (
                  <p>Select a voice to see its details.</p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-primary gap-2"
                onClick={handlePreview}
                disabled={
                  !isSpeechSupported ||
                  !settings.speechEnabled ||
                  !selectedVoice ||
                  isPreviewing
                }
              >
                <Volume2 className="size-4" />
                {isPreviewing ? "Previewing..." : "Preview voice"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;



