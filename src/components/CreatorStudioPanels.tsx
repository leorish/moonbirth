import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, RotateCcw, Upload } from "lucide-react";
import {
  BirthdayConfig,
  PhotoAspectMode,
  PhotoTapeStyle,
} from "../config/birthdayConfig";
import {
  EditableQuote,
  GalleryLayoutMode,
  QuoteAlignment,
  QuoteFontStyle,
  QuoteLanguage,
} from "../config/loveNotesData";

interface CreatorStudioPanelsProps {
  draft: BirthdayConfig;
  setDraft: React.Dispatch<React.SetStateAction<BirthdayConfig>>;
}

export const CreatorStudioPanels: React.FC<CreatorStudioPanelsProps> = ({
  draft,
  setDraft,
}) => {
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [selectedQuoteIdx, setSelectedQuoteIdx] = useState(0);

  const activePhoto = draft.photos[selectedPhotoIdx] || draft.photos[0];
  const activeQuote = draft.originalQuotes[selectedQuoteIdx] || draft.originalQuotes[0];

  const updateActivePhoto = (patch: Partial<typeof activePhoto>) => {
    const next = [...draft.photos];
    next[selectedPhotoIdx] = { ...activePhoto, ...patch };
    setDraft({ ...draft, photos: next });
  };

  const movePhoto = (dir: -1 | 1) => {
    const target = selectedPhotoIdx + dir;
    if (target < 0 || target >= draft.photos.length) return;
    const next = [...draft.photos];
    [next[selectedPhotoIdx], next[target]] = [next[target], next[selectedPhotoIdx]];
    setDraft({ ...draft, photos: next });
    setSelectedPhotoIdx(target);
  };

  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateActivePhoto({ src: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const updateActiveQuote = (patch: Partial<EditableQuote>) => {
    const next = [...draft.originalQuotes];
    next[selectedQuoteIdx] = { ...activeQuote, ...patch };
    setDraft({ ...draft, originalQuotes: next });
  };

  const handleAddQuote = () => {
    const num = String(draft.originalQuotes.length + 1).padStart(2, "0");
    const newQuote: EditableQuote = {
      id: `custom-q-${Date.now()}`,
      numberLabel: num,
      title: `New Note ${num}`,
      originalText: "Write your new romantic quote or memory here...",
      language: "english",
      screenAssignment: 7,
      alignment: "center",
      fontStyle: "italic",
      paperColor: "#f4ead7",
      revealStyle: "fade",
    };
    setDraft({
      ...draft,
      originalQuotes: [...draft.originalQuotes, newQuote],
    });
    setSelectedQuoteIdx(draft.originalQuotes.length);
  };

  return (
    <div className="space-y-3">
      {/* 1. PHOTO & POLAROID STUDIO */}
      <details className="p-3 bg-[#f4ead7] border border-[#b89f76] rounded-sm">
        <summary className="cursor-pointer font-bold text-[#5c0f1e]">
          Polaroid Photo Studio (Replace, Crop, Frame, Rotate &amp; Reorder)
        </summary>

        {activePhoto && (
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedPhotoIdx}
                onChange={(e) => setSelectedPhotoIdx(Number(e.target.value))}
                aria-label="Select Polaroid photo to customize"
                className="flex-1 min-w-[160px] px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
              >
                {draft.photos.map((p, idx) => (
                  <option key={p.id} value={idx}>
                    {idx + 1}. {p.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => movePhoto(-1)}
                disabled={selectedPhotoIdx === 0}
                title="Move photo up"
                className="px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm disabled:opacity-40 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => movePhoto(1)}
                disabled={selectedPhotoIdx === draft.photos.length - 1}
                title="Move photo down"
                className="px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm disabled:opacity-40 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <label className="px-2.5 py-1.5 bg-[#8b1a2b] text-[#f3e6e0] rounded-sm text-xs flex items-center gap-1 cursor-pointer">
                <Upload className="w-3 h-3" />
                <span>Replace Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLocalImageUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">Image Path or Data URL</span>
                <input
                  type="text"
                  value={activePhoto.src}
                  onChange={(e) => updateActivePhoto({ src: e.target.value })}
                  className="w-full mt-0.5 px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                />
              </label>
              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">Polaroid Caption</span>
                <input
                  type="text"
                  value={activePhoto.caption}
                  onChange={(e) => updateActivePhoto({ caption: e.target.value })}
                  className="w-full mt-0.5 px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">Fit Mode</span>
                <select
                  value={activePhoto.objectFit || "cover"}
                  onChange={(e) =>
                    updateActivePhoto({ objectFit: e.target.value as "cover" | "contain" })
                  }
                  className="w-full mt-0.5 px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                >
                  <option value="cover">Cover</option>
                  <option value="contain">Contain</option>
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">Aspect Mode</span>
                <select
                  value={activePhoto.aspectMode || "portrait"}
                  onChange={(e) =>
                    updateActivePhoto({ aspectMode: e.target.value as PhotoAspectMode })
                  }
                  className="w-full mt-0.5 px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                  <option value="square">Square</option>
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">Tape / Clip Style</span>
                <select
                  value={activePhoto.tapeStyle || "masking"}
                  onChange={(e) =>
                    updateActivePhoto({ tapeStyle: e.target.value as PhotoTapeStyle })
                  }
                  className="w-full mt-0.5 px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                >
                  <option value="masking">Masking Tape</option>
                  <option value="gold">Gold Tape</option>
                  <option value="blush">Blush Tape</option>
                  <option value="clip">Metal Clip</option>
                  <option value="none">None</option>
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">
                  Tilt ({activePhoto.rotation ?? 0}°)
                </span>
                <input
                  type="range"
                  min={-8}
                  max={8}
                  step={0.5}
                  value={activePhoto.rotation ?? 0}
                  onChange={(e) => updateActivePhoto({ rotation: Number(e.target.value) })}
                  className="w-full mt-2 accent-[#8b1a2b]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">
                  Focal Crop Position (e.g. 50% 25%)
                </span>
                <input
                  type="text"
                  value={activePhoto.objectPosition || "50% 30%"}
                  onChange={(e) => updateActivePhoto({ objectPosition: e.target.value })}
                  className="w-full mt-0.5 px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                />
              </label>

              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">Linked Back-Side Quote</span>
                <select
                  value={activePhoto.quoteId || ""}
                  onChange={(e) => updateActivePhoto({ quoteId: e.target.value })}
                  className="w-full mt-0.5 px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                >
                  <option value="">Use Custom Back Note</option>
                  {[...draft.originalQuotes, ...draft.unfinishedSayings].map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.numberLabel} · {q.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}
      </details>

      {/* 2. QUOTE & POETRY EDITOR */}
      <details className="p-3 bg-[#f4ead7] border border-[#b89f76] rounded-sm">
        <summary className="cursor-pointer font-bold text-[#5c0f1e]">
          Quotes &amp; Poetry Editor ({draft.originalQuotes.length} Quotes)
        </summary>

        {activeQuote && (
          <div className="mt-3 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedQuoteIdx}
                onChange={(e) => setSelectedQuoteIdx(Number(e.target.value))}
                aria-label="Select quote to customize"
                className="flex-1 min-w-[160px] px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
              >
                {draft.originalQuotes.map((q, idx) => (
                  <option key={q.id} value={idx}>
                    {q.numberLabel} · {q.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleAddQuote}
                className="px-2.5 py-1.5 bg-[#8b1a2b] text-[#f3e6e0] rounded-sm text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Quote</span>
              </button>

              {activeQuote.editedText && (
                <button
                  type="button"
                  onClick={() => updateActiveQuote({ editedText: undefined })}
                  className="px-2.5 py-1.5 bg-[#fffaf0] border border-[#b89f76] text-[#5c0f1e] rounded-sm text-xs flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Original</span>
                </button>
              )}
            </div>

            <textarea
              rows={5}
              value={activeQuote.editedText ?? activeQuote.originalText}
              onChange={(e) => updateActiveQuote({ editedText: e.target.value })}
              className="w-full p-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs leading-relaxed"
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">Language</span>
                <select
                  value={activeQuote.language}
                  onChange={(e) =>
                    updateActiveQuote({ language: e.target.value as QuoteLanguage })
                  }
                  className="w-full mt-0.5 px-2 py-1 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                >
                  <option value="english">English</option>
                  <option value="hinglish">Hinglish</option>
                  <option value="hindi">Hindi (Devanagari)</option>
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">Font Style</span>
                <select
                  value={activeQuote.fontStyle}
                  onChange={(e) =>
                    updateActiveQuote({ fontStyle: e.target.value as QuoteFontStyle })
                  }
                  className="w-full mt-0.5 px-2 py-1 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                >
                  <option value="serif">Playfair Serif</option>
                  <option value="italic">Playfair Italic</option>
                  <option value="handwriting">Caveat Handwritten</option>
                  <option value="typewriter">Special Elite</option>
                  <option value="devanagari">Noto Devanagari</option>
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">Alignment</span>
                <select
                  value={activeQuote.alignment}
                  onChange={(e) =>
                    updateActiveQuote({ alignment: e.target.value as QuoteAlignment })
                  }
                  className="w-full mt-0.5 px-2 py-1 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] text-[#5c0f1e]">Screen (1–10)</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={activeQuote.screenAssignment}
                  onChange={(e) =>
                    updateActiveQuote({
                      screenAssignment: Math.max(1, Math.min(10, Number(e.target.value) || 7)),
                    })
                  }
                  className="w-full mt-0.5 px-2 py-1 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
                />
              </label>
            </div>
          </div>
        )}
      </details>

      {/* 3. COLLECTION & LAYOUT CUSTOMIZER */}
      <details className="p-3 bg-[#f4ead7] border border-[#b89f76] rounded-sm">
        <summary className="cursor-pointer font-bold text-[#5c0f1e]">
          Collection Titles, Layout Mode &amp; Optional Sections
        </summary>

        <div className="mt-3 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label className="block">
              <span className="text-[11px] text-[#5c0f1e]">Polaroid Gallery Title</span>
              <input
                type="text"
                value={draft.gallerySettings.polaroidGalleryTitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    gallerySettings: {
                      ...draft.gallerySettings,
                      polaroidGalleryTitle: e.target.value,
                    },
                  })
                }
                className="w-full mt-0.5 px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
              />
            </label>

            <label className="block">
              <span className="text-[11px] text-[#5c0f1e]">Gallery Layout Mode</span>
              <select
                value={draft.gallerySettings.layoutMode}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    gallerySettings: {
                      ...draft.gallerySettings,
                      layoutMode: e.target.value as GalleryLayoutMode,
                    },
                  })
                }
                className="w-full mt-0.5 px-2 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-sm text-xs"
              >
                <option value="grid">Polaroid Grid</option>
                <option value="stack">Intimate Stack</option>
                <option value="editorial">Editorial Spread</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
            {(
              [
                { key: "showLoveNotes" as const, label: "Love Notes (3 Chapters)" },
                { key: "showEyesMoonlight" as const, label: "Eyes & Moonlight" },
                { key: "showLittlePrachi" as const, label: "Little Prachi" },
                { key: "showUnfinishedQuotes" as const, label: "12 Unfinished Lines" },
                { key: "showArtworkReferences" as const, label: "Artwork Sheets" },
              ]
            ).map(({ key, label }) => (
              <label
                key={key}
                className="flex items-center gap-1.5 text-[11px] text-[#3b1219] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={draft.gallerySettings[key]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      gallerySettings: {
                        ...draft.gallerySettings,
                        [key]: e.target.checked,
                      },
                    })
                  }
                  className="accent-[#8b1a2b]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </details>
    </div>
  );
};
