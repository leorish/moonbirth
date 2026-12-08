import React, { useState } from "react";
import { Download, RotateCcw, Upload, Check, AlertCircle, Smile, Sparkles } from "lucide-react";
import { validateAndMergeConfig } from "../config/birthdayConfig";
import { AnimationIntensity, useBirthdayConfig } from "../context/ConfigContext";
import { useFlowerCompanion } from "../context/FlowerCompanionProvider";
import { AccessibleModal } from "./AccessibleModal";
import { CreatorStudioPanels } from "./CreatorStudioPanels";
import { PaperButton } from "./ScrapbookPrimitives";

interface CreatorEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReplayEntryIntro?: () => void;
  onLockSite?: () => void;
}

export const CreatorEditorModal: React.FC<CreatorEditorModalProps> = ({
  isOpen,
  onClose,
  onReplayEntryIntro,
  onLockSite,
}) => {
  const {
    config,
    hasLocalEdits,
    updateConfig,
    resetConfigToDefault,
    resetStory,
    animationIntensity,
    setAnimationIntensity,
    cuteExpressionsEnabled,
    setCuteExpressionsEnabled,
  } = useBirthdayConfig();
  const { isHidden: companionHidden, setHidden: setCompanionHidden } = useFlowerCompanion();

  const [tab, setTab] = useState<"viewer" | "creator">("viewer");
  const [draft, setDraft] = useState(config);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Sync draft when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setDraft(config);
      setStatusMsg(null);
    }
  }, [isOpen, config]);

  const handleSaveLocal = () => {
    updateConfig(draft);
    setStatusMsg({
      type: "ok",
      text: "Saved locally on this browser. Export JSON to update your deployed code permanently.",
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "prachi-birthday-config.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    setStatusMsg({ type: "ok", text: "Configuration JSON downloaded." });
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const res = validateAndMergeConfig(parsed);
        if (res.valid && res.config) {
          setDraft(res.config);
          updateConfig(res.config);
          setStatusMsg({ type: "ok", text: "Imported & validated configuration!" });
        } else {
          setStatusMsg({ type: "err", text: res.error || "Invalid JSON structure." });
        }
      } catch {
        setStatusMsg({ type: "err", text: "Could not parse JSON file." });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Scrapbook Settings and Creator Content Manager"
      maxWidthClass="max-w-2xl"
    >
      <div className="pr-8">
        <h2 className="font-script text-3xl sm:text-4xl text-[#5c0f1e]">
          Scrapbook Preferences
        </h2>
        <p className="font-typewriter text-xs text-[#8b1a2b] mb-4">
          Animation controls, progress reset &amp; local creator customization
        </p>

        {/* Tabs */}
        <div className="flex gap-2 mb-5 border-b border-[#8b1a2b]/25 pb-2">
          <button
            type="button"
            onClick={() => setTab("viewer")}
            className={`min-h-[40px] px-4 py-1.5 font-typewriter text-xs sm:text-sm rounded-sm cursor-pointer transition-colors ${
              tab === "viewer"
                ? "bg-[#8b1a2b] text-[#f3e6e0]"
                : "bg-[#dfd0b2] text-[#3b1219] hover:bg-[#d2be98]"
            }`}
          >
            Experience &amp; Progress
          </button>
          <button
            type="button"
            onClick={() => setTab("creator")}
            className={`min-h-[40px] px-4 py-1.5 font-typewriter text-xs sm:text-sm rounded-sm cursor-pointer transition-colors ${
              tab === "creator"
                ? "bg-[#8b1a2b] text-[#f3e6e0]"
                : "bg-[#dfd0b2] text-[#3b1219] hover:bg-[#d2be98]"
            }`}
          >
            Creator Content Manager
          </button>
        </div>

        {tab === "viewer" ? (
          <div className="space-y-5 font-typewriter text-sm text-[#3b1219]">
            {/* Animation Intensity */}
            <div>
              <p className="font-bold text-[#5c0f1e] mb-2">Animation Intensity</p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "full", label: "Full Magic" },
                    { id: "gentle", label: "Gentle" },
                    { id: "reduced", label: "Minimal" },
                  ] as Array<{ id: AnimationIntensity; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAnimationIntensity(opt.id)}
                    className={`min-h-[44px] px-3 py-2 border rounded-sm text-xs sm:text-sm cursor-pointer transition-all ${
                      animationIntensity === opt.id
                        ? "bg-[#8b1a2b] text-[#f3e6e0] border-[#c9a45c]"
                        : "bg-[#f6eedf] text-[#3b1219] border-[#b89f76] hover:bg-[#eadcc2]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Flower Companion Preferences */}
            <div className="p-4 bg-[#f4ead7] border border-[#b89f76] rounded-sm space-y-2.5">
              <p className="font-bold text-[#5c0f1e]">Cherry-Blossom Companion</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCuteExpressionsEnabled(!cuteExpressionsEnabled)}
                  aria-pressed={cuteExpressionsEnabled}
                  className={`min-h-[40px] px-3 py-1.5 rounded-sm border text-xs flex items-center gap-1.5 cursor-pointer transition-colors ${
                    cuteExpressionsEnabled
                      ? "bg-[#8b1a2b] text-[#f3e6e0] border-[#c9a45c]"
                      : "bg-[#fffaf0] text-[#3b1219] border-[#b89f76]"
                  }`}
                >
                  <Smile className="w-3.5 h-3.5" />
                  <span>Cute Expressions: {cuteExpressionsEnabled ? "On" : "Off (Pure Botanical)"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCompanionHidden(!companionHidden)}
                  className="min-h-[40px] px-3 py-1.5 rounded-sm bg-[#fffaf0] text-[#3b1219] border border-[#b89f76] text-xs cursor-pointer hover:bg-[#eadcc2]"
                >
                  {companionHidden ? "Show Flower Companion" : "Hide Flower Companion"}
                </button>
              </div>
            </div>

            {/* Start Again / Progress Reset */}
            <div className="p-4 bg-[#f4ead7] border border-[#b89f76] rounded-sm">
              <p className="font-bold text-[#5c0f1e] mb-1">Start Again</p>
              <p className="text-xs text-[#5c0f1e]/80 mb-3">
                Your progress is remembered locally on this device so you can pick up right where you left off.
              </p>
              <div className="flex flex-wrap gap-3">
                <PaperButton
                  onClick={() => {
                    resetStory({ resetKeepsakes: true });
                    onClose();
                  }}
                  variant="crimson"
                  className="text-xs px-4"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Start Fresh (Reset All)</span>
                </PaperButton>
                <PaperButton
                  onClick={() => {
                    resetStory({ resetKeepsakes: false });
                    onClose();
                  }}
                  variant="cream"
                  className="text-xs px-4"
                >
                  <span>Go to Page 1 (Keep Keepsakes)</span>
                </PaperButton>
                {config.enableFlowerGame && (
                  <PaperButton
                    onClick={() => {
                      resetStory({ resetKeepsakes: false, resetIntro: true });
                      onClose();
                    }}
                    variant="gold"
                    className="text-xs px-4"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Replay Flower Intro</span>
                  </PaperButton>
                )}
              </div>
              {(onReplayEntryIntro || onLockSite) && (
                <div className="mt-3 pt-2.5 border-t border-[#b89f76]/50 flex flex-wrap items-center gap-4">
                  {onReplayEntryIntro && (
                    <button
                      type="button"
                      onClick={onReplayEntryIntro}
                      className="text-xs text-[#8b1a2b] underline underline-offset-4 hover:text-[#5c0f1e] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] rounded-xs"
                    >
                      Replay intro
                    </button>
                  )}
                  {onLockSite && (
                    <button
                      type="button"
                      onClick={onLockSite}
                      className="text-xs text-[#5c0f1e] underline underline-offset-4 hover:text-[#8b1a2b] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] rounded-xs"
                    >
                      Lock website (Password Screen)
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4 font-typewriter text-xs sm:text-sm text-[#3b1219]">
            {/* Honest Disclaimer */}
            <div className="p-3 bg-[#f6eedf] border border-[#8b1a2b]/35 text-[#5c0f1e] text-xs leading-relaxed">
              <strong>Local Preview Editor:</strong> Changes saved here stay in this browser&apos;s{" "}
              <code>localStorage</code> on this device only. To publish changes for Prachi everywhere, export JSON and copy values into{" "}
              <code>src/config/birthdayConfig.ts</code> before building.
            </div>

            {statusMsg && (
              <div
                className={`p-3 rounded-sm flex items-center gap-2 text-xs ${
                  statusMsg.type === "ok"
                    ? "bg-[#2b4532] text-[#f3e6e0]"
                    : "bg-[#8b1a2b] text-[#f3e6e0]"
                }`}
              >
                {statusMsg.type === "ok" ? (
                  <Check className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{statusMsg.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-[#5c0f1e] font-bold">Birthday Girl Name</span>
                <input
                  type="text"
                  value={draft.girlName}
                  onChange={(e) => setDraft({ ...draft, girlName: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs text-[#5c0f1e] font-bold">Your Signature</span>
                <input
                  type="text"
                  value={draft.yourName}
                  onChange={(e) => setDraft({ ...draft, yourName: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs text-[#5c0f1e] font-bold">Birthday ISO (IST)</span>
                <input
                  type="text"
                  value={draft.birthday}
                  onChange={(e) => setDraft({ ...draft, birthday: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs text-[#5c0f1e] font-bold">YouTube Video ID</span>
                <input
                  type="text"
                  value={draft.youtubeId}
                  onChange={(e) => setDraft({ ...draft, youtubeId: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs text-[#5c0f1e] font-bold">Background Audio URL</span>
                <input
                  type="text"
                  value={draft.bgMusic}
                  onChange={(e) => setDraft({ ...draft, bgMusic: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs text-[#5c0f1e] font-bold">Voice Message URL</span>
                <input
                  type="text"
                  value={draft.voiceMessageUrl}
                  onChange={(e) => setDraft({ ...draft, voiceMessageUrl: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs text-[#5c0f1e] font-bold">
                Love Letter Lines (one per line)
              </span>
              <textarea
                rows={4}
                value={draft.letterText.join("\n")}
                onChange={(e) =>
                  setDraft({ ...draft, letterText: e.target.value.split("\n") })
                }
                className="mt-1 w-full px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#5c0f1e] font-bold">
                Bouquet Messages (8 lines)
              </span>
              <textarea
                rows={3}
                value={draft.bouquetMessages.join("\n")}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    bouquetMessages: e.target.value.split("\n").slice(0, 8),
                  })
                }
                className="mt-1 w-full px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#5c0f1e] font-bold">
                16 Jar Notes (one per line)
              </span>
              <textarea
                rows={4}
                value={draft.reasons16.join("\n")}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    reasons16: e.target.value.split("\n").slice(0, 16),
                  })
                }
                className="mt-1 w-full px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm"
              />
            </label>

            <label className="block">
              <span className="text-xs text-[#5c0f1e] font-bold">Final Birthday Wish</span>
              <textarea
                rows={2}
                value={draft.finalWish}
                onChange={(e) => setDraft({ ...draft, finalWish: e.target.value })}
                className="mt-1 w-full px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm"
              />
            </label>

            {/* Quick Photo URL Editor (first 4 + booth) */}
            <details className="p-3 bg-[#f4ead7] border border-[#b89f76] rounded-sm">
              <summary className="cursor-pointer font-bold text-[#5c0f1e]">
                Edit Photo URLs &amp; Captions ({draft.photos.length} gallery + 4 booth)
              </summary>
              <div className="mt-3 space-y-2 max-h-48 overflow-y-auto pr-1">
                {draft.photos.map((p, idx) => (
                  <div key={p.id} className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-b border-[#b89f76]/40 pb-2">
                    <input
                      type="text"
                      placeholder={`${p.label} URL`}
                      value={p.src}
                      onChange={(e) => {
                        const next = [...draft.photos];
                        next[idx] = { ...p, src: e.target.value };
                        setDraft({ ...draft, photos: next });
                      }}
                      className="px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Caption"
                      value={p.caption}
                      onChange={(e) => {
                        const next = [...draft.photos];
                        next[idx] = { ...p, caption: e.target.value };
                        setDraft({ ...draft, photos: next });
                      }}
                      className="px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                    />
                  </div>
                ))}
                {draft.photoBoothStrip.map((p, idx) => (
                  <div key={p.id} className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-b border-[#b89f76]/40 pb-2">
                    <input
                      type="text"
                      placeholder={`${p.label} URL`}
                      value={p.src}
                      onChange={(e) => {
                        const next = [...draft.photoBoothStrip];
                        next[idx] = { ...p, src: e.target.value };
                        setDraft({ ...draft, photoBoothStrip: next });
                      }}
                      className="px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Booth Caption"
                      value={p.caption}
                      onChange={(e) => {
                        const next = [...draft.photoBoothStrip];
                        next[idx] = { ...p, caption: e.target.value };
                        setDraft({ ...draft, photoBoothStrip: next });
                      }}
                      className="px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                    />
                  </div>
                ))}
              </div>
            </details>

            {/* New Photo, Quote & Collection Studio */}
            <CreatorStudioPanels draft={draft} setDraft={setDraft} />

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <PaperButton onClick={handleSaveLocal} variant="crimson" className="text-xs px-4">
                Save Locally
              </PaperButton>
              <PaperButton onClick={handleExportJson} variant="gold" className="text-xs px-4">
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </PaperButton>
              <label className="min-h-[44px] px-4 py-2 rounded-sm border-2 border-[#b89f76] bg-[#e8dcc4] text-[#3b1219] text-xs font-typewriter flex items-center gap-1.5 cursor-pointer hover:bg-[#f2e8d4]">
                <Upload className="w-3.5 h-3.5" />
                <span>Import JSON</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportJson}
                  className="sr-only"
                />
              </label>
              {hasLocalEdits && (
                <button
                  type="button"
                  onClick={() => {
                    resetConfigToDefault();
                    setStatusMsg({ type: "ok", text: "Restored default configuration." });
                  }}
                  className="min-h-[44px] px-3 text-xs underline text-[#8b1a2b] cursor-pointer"
                >
                  Restore Defaults
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </AccessibleModal>
  );
};
