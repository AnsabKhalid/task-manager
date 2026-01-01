import { useEffect, useMemo, useState } from "react";
import EmojiPickerLib from "emoji-picker-react";
import toast from "react-hot-toast";
import { X, Sparkles } from "lucide-react";

const emojiRegex = /\p{RI}\p{RI}|\p{Emoji}(\p{EMod}+|\u{FE0F}\u{20E3}?|[\u{E0020}-\u{E007E}]+\u{E007F})?(\u{200D}\p{Emoji}(\p{EMod}+|\u{FE0F}\u{20E3}?|[\u{E0020}-\u{E007E}]+\u{E007F})?)+|\p{EPres}(\p{EMod}+|\u{FE0F}\u{20E3}?|[\u{E0020}-\u{E007E}]+\u{E007F})?|\p{Emoji}(\p{EMod}+|\u{FE0F}\u{20E3}?|[\u{E0020}-\u{E007E}]+\u{E007F})/gu;

const EmojiPicker = ({
  label,
  value,
  onChange,
  placeholder = "Pick the perfect emoji",
  className = "",
  name = "",
  type = "item",
}) => {
  const [open, setOpen] = useState(false);
  const [recentEmojis, setRecentEmojis] = useState([]);
  const [session, setSession] = useState(null);
  const [isAILoading, setIsAILoading] = useState(false);
  const [currentTheme, setCurrentTheme] = useState("light");

  const canUseAI = useMemo(
    () => typeof window !== "undefined" && "LanguageModel" in window,
    []
  );

  // Detect current theme
  useEffect(() => {
    const detectTheme = () => {
      const theme =
        document.documentElement.getAttribute("data-theme") || "light";
      // Determine if theme is dark or light based on common naming conventions
      const darkThemes = [
        "dark",
        "night",
        "forest",
        "black",
        "dracula",
        "business",
        "coffee",
        "sunset",
      ];
      const isDark = darkThemes.some((darkTheme) =>
        theme.toLowerCase().includes(darkTheme)
      );
      setCurrentTheme(isDark ? "dark" : "light");
    };

    detectTheme();

    // Watch for theme changes
    const observer = new MutationObserver(detectTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  const unifiedToEmoji = (unified) => {
    if (!unified) return "";
    return unified
      .split("-")
      .map((code) => String.fromCodePoint(parseInt(code, 16)))
      .join("");
  };

  const emojiToUnified = (emoji) => {
    return Array.from(emoji)
      .map((char) => {
        const codePoint = char.codePointAt(0);
        return codePoint ? codePoint.toString(16).toUpperCase() : "";
      })
      .filter(Boolean)
      .join("-")
      .toLowerCase();
  };

  useEffect(() => {
    if (!open) return;
    try {
      const stored = JSON.parse(
        localStorage.getItem("epr_suggested") || "null"
      );
      if (Array.isArray(stored)) {
        const emojis = stored
          .sort((a, b) => b.count - a.count)
          .slice(0, 8)
          .map((item) => unifiedToEmoji(item.unified))
          .filter(Boolean);
        setRecentEmojis(emojis);
      }
    } catch {
      setRecentEmojis([]);
    }
  }, [open]);

  useEffect(() => {
    if (!canUseAI || session) return;
    let isMounted = true;
    const createSession = async () => {
      try {
        const LanguageModel = window.LanguageModel;
        if (!LanguageModel) return;
        const newSession = await LanguageModel.create();
        if (isMounted) {
          setSession(newSession);
          console.log("✅ AI Session created successfully");
        }
      } catch (error) {
        console.warn("Failed to create LanguageModel session", error);
      }
    };
    createSession();
    return () => {
      isMounted = false;
    };
  }, [canUseAI, session]);

  const handleEmojiClick = (emojiData) => {
    onChange(emojiData.emoji);
    setOpen(false);
  };

  const handleSuggestionClick = (emoji) => {
    onChange(emoji);
    setOpen(false);
  };

  const handleClear = () => {
    onChange("");
  };

  const requestAIEmoji = async () => {
    if (!canUseAI) {
      toast.error(
        "AI emoji suggestions require Chrome Dev/Canary (v127+) with Prompt API enabled."
      );
      console.error("❌ LanguageModel API not available in window");
      return;
    }
    if (!name?.trim()) {
      toast.error(
        `Enter a ${type} name first so AI can understand the context.`
      );
      return;
    }
    if (name.trim().length < 3) {
      toast.error("Name must be at least 3 characters long.");
      return;
    }

    setIsAILoading(true);
    const startTime = Date.now();

    try {
      const LanguageModel = window.LanguageModel;
      let sessionInstance = session;

      if (!sessionInstance) {
        console.log("⏳ Creating new AI session...");
        sessionInstance = await LanguageModel.create();
        setSession(sessionInstance);
        console.log("✅ AI session created");
      }

      const prompt = `Respond with ONLY ONE emoji that best represents this ${type}: "${name}". DO NOT include any other text, explanations, or symbols. Just the SINGLE emoji.`;
      console.log("🤖 AI Prompt:", prompt);
      console.log("📝 Using name:", name);

      const response = await sessionInstance.prompt(prompt);

      console.log("✅ AI Raw Response:", response);

      const cleaned = response.trim().replace(/\*/g, "").replace(/`/g, "");
      const extracted = cleaned.match(emojiRegex) || [];
      const unique = [...new Set(extracted)];

      console.log("Extracted emojis:", unique);

      if (!unique.length) {
        toast.error("AI could not find an emoji. Try a different name.");
        return;
      }

      let emojiResponse = unique[0];

      // Map of emojis that need variant selectors
      const emojiMap = {
        "☮": "✌️",
        "🎙": "🎙️",
        "🗣": "🗣️",
        "✈": "✈️",
        "🍽": "🍽️",
        "⌨": "⌨️",
        "🖱": "🖱️",
      };

      if (emojiResponse in emojiMap) {
        emojiResponse = emojiMap[emojiResponse];
        console.log("Emoji replaced with variant:", emojiResponse);
      }

      const unified = emojiToUnified(emojiResponse);
      console.log("Unified code:", unified);

      onChange(emojiResponse);
      setOpen(false);

      const duration = Date.now() - startTime;
      console.log(`✅ AI emoji generated in ${duration}ms`);
      toast.success("AI found the perfect emoji!");
    } catch (error) {
      console.error("AI emoji selection failed:", error);
      toast.error(
        `Failed to fetch AI emoji: ${error.message || "Unknown error"}`
      );
    } finally {
      setIsAILoading(false);
    }
  };

  return (
    <div className={`form-control w-full ${className}`}>
      {label && (
        <label className="label">
          <span className="label-text">{label}</span>
        </label>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="w-16 h-16 rounded-full bg-base-200 flex items-center justify-center border border-base-300 text-3xl">
            {value || "😀"}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setOpen(true)}
            >
              {value ? "Change emoji" : placeholder}
            </button>

            {value && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleClear}
              >
                Remove
              </button>
            )}

            {canUseAI && (
              <button
                type="button"
                className={`btn btn-secondary gap-2 ${
                  isAILoading ? "loading" : ""
                }`}
                onClick={requestAIEmoji}
                disabled={isAILoading || (name?.length ?? 0) < 3}
                title={
                  (name?.length ?? 0) < 3
                    ? "Enter at least 3 characters"
                    : "Use AI to find the perfect emoji"
                }
              >
                <Sparkles className="size-4" />
                {isAILoading ? "Finding..." : "AI Emoji"}
              </button>
            )}
          </div>
        </div>

        {/* Modal */}
        {open && (
          <div className="modal modal-open">
            <div className="modal-box max-w-lg p-0 overflow-hidden">
              {/* Modal Header */}
              <div className="sticky top-0 z-10 bg-base-100 border-b border-base-300 px-6 py-4 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg">Choose Emoji</h3>
                  <p className="text-sm text-base-content/70">
                    Pick the perfect emoji for your {type}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-circle btn-ghost"
                  onClick={() => setOpen(false)}
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-4">
                {recentEmojis.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold mb-2">Quick picks</p>
                    <div className="flex flex-wrap gap-2">
                      {recentEmojis.map((emoji, index) => (
                        <button
                          key={`${emoji}-${index}`}
                          type="button"
                          className="btn btn-sm hover:btn-primary"
                          onClick={() => handleSuggestionClick(emoji)}
                        >
                          <span className="text-xl">{emoji}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Emoji Picker with theme support */}
                <div className="rounded-lg overflow-hidden">
                  <EmojiPickerLib
                    onEmojiClick={handleEmojiClick}
                    autoFocusSearch={false}
                    width="100%"
                    height={400}
                    searchPlaceHolder="Search emoji"
                    theme={currentTheme}
                    previewConfig={{
                      showPreview: true,
                    }}
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="sticky bottom-0 bg-base-100 border-t border-base-300 px-6 py-4">
                <button
                  type="button"
                  className="btn btn-block"
                  onClick={() => setOpen(false)}
                >
                  Done
                </button>
              </div>
            </div>
            <div className="modal-backdrop" onClick={() => setOpen(false)} />
          </div>
        )}
      </div>
    </div>
  );
};

export default EmojiPicker;
