"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { RichTextBlock, TextRun } from "@/lib/content/types";

function runsToText(runs: TextRun[]): string {
  return runs.map((r) => r.text).join("");
}

export default function RichTextEditor({
  blocks,
  onChange,
  allowContactCard = false,
}: {
  blocks: RichTextBlock[];
  onChange: (next: RichTextBlock[]) => void;
  allowContactCard?: boolean;
}) {
  function updateBlock(index: number, next: RichTextBlock) {
    const copy = [...blocks];
    copy[index] = next;
    onChange(copy);
  }

  function removeBlock(index: number) {
    if (blocks.length <= 1) return;
    onChange(blocks.filter((_, i) => i !== index));
  }

  function moveBlock(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  }

  function addBlock(type: RichTextBlock["type"]) {
    if (type === "paragraph") {
      onChange([...blocks, { type: "paragraph", runs: [{ text: "" }] }]);
    } else if (type === "subheading") {
      onChange([...blocks, { type: "subheading", text: "Subheading" }]);
    } else if (type === "bullet_list") {
      onChange([...blocks, { type: "bullet_list", items: [[{ text: "Item 1" }]] }]);
    } else if (type === "callout") {
      onChange([...blocks, { type: "callout", title: "Note:", runs: [{ text: "" }] }]);
    } else if (type === "contact_card") {
      onChange([
        ...blocks,
        {
          type: "contact_card",
          businessLabel: "Jyoti Foods / Sunaulo Jyoti",
          showBusinessPrefix: true,
          showAddressPrefix: true,
          showWebsite: true,
          useGlobalContact: true,
        },
      ]);
    }
  }

  return (
    <div className="space-y-3">
      {blocks.map((block, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-neutral-200 bg-[#FAF7F0]/70 p-3 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C96F05]">
              {block.type.replace("_", " ")}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => moveBlock(idx, -1)}
                disabled={idx === 0}
                aria-label="Move block up"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveBlock(idx, 1)}
                disabled={idx === blocks.length - 1}
                aria-label="Move block down"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeBlock(idx)}
                disabled={blocks.length <= 1}
                aria-label="Remove block"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 disabled:opacity-30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {block.type === "paragraph" && (
            <div className="space-y-2">
              {block.runs.map((run, rIdx) => (
                <div key={rIdx} className="rounded-lg border border-neutral-200 bg-white p-2 space-y-2">
                  <textarea
                    rows={2}
                    value={run.text}
                    onChange={(e) => {
                      const nextRuns = [...block.runs];
                      nextRuns[rIdx] = { ...run, text: e.target.value };
                      updateBlock(idx, { ...block, runs: nextRuns });
                    }}
                    placeholder="Paragraph text..."
                    className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-base sm:text-sm leading-relaxed outline-none focus:border-[#C96F05]"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-neutral-700">
                      <input
                        type="checkbox"
                        checked={Boolean(run.bold)}
                        onChange={(e) => {
                          const nextRuns = [...block.runs];
                          nextRuns[rIdx] = { ...run, bold: e.target.checked };
                          updateBlock(idx, { ...block, runs: nextRuns });
                        }}
                      />
                      Bold
                    </label>
                    <input
                      type="text"
                      value={run.href ?? ""}
                      onChange={(e) => {
                        const nextRuns = [...block.runs];
                        const val = e.target.value;
                        nextRuns[rIdx] = {
                          ...run,
                          href: val || undefined,
                          external: val.startsWith("http://") || val.startsWith("https://"),
                        };
                        updateBlock(idx, { ...block, runs: nextRuns });
                      }}
                      placeholder="Optional link (/products or https://...)"
                      className="flex-1 min-w-[160px] rounded-lg border border-neutral-200 px-2.5 py-1.5 text-base sm:text-xs outline-none focus:border-[#C96F05]"
                    />
                    {block.runs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          updateBlock(idx, {
                            ...block,
                            runs: block.runs.filter((_, i) => i !== rIdx),
                          });
                        }}
                        className="text-xs font-medium text-red-600 px-2 py-1"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  updateBlock(idx, { ...block, runs: [...block.runs, { text: "" }] })
                }
                className="text-xs font-semibold text-[#C96F05] hover:underline"
              >
                + Add text / link segment
              </button>
            </div>
          )}

          {block.type === "subheading" && (
            <input
              type="text"
              value={block.text}
              onChange={(e) => updateBlock(idx, { ...block, text: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-neutral-200 bg-white px-3 text-base sm:text-sm font-semibold outline-none focus:border-[#C96F05]"
            />
          )}

          {block.type === "bullet_list" && (
            <div className="space-y-2">
              {block.items.map((itemRuns, iIdx) => (
                <div key={iIdx} className="flex items-start gap-2">
                  <input
                    type="text"
                    value={runsToText(itemRuns)}
                    onChange={(e) => {
                      const nextItems = [...block.items];
                      nextItems[iIdx] = [{ text: e.target.value }];
                      updateBlock(idx, { ...block, items: nextItems });
                    }}
                    className="flex-1 min-h-[44px] rounded-lg border border-neutral-200 bg-white px-3 text-base sm:text-sm outline-none focus:border-[#C96F05]"
                  />
                  {block.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock(idx, {
                          ...block,
                          items: block.items.filter((_, k) => k !== iIdx),
                        })
                      }
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600"
                      aria-label="Remove bullet item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  updateBlock(idx, { ...block, items: [...block.items, [{ text: "" }]] })
                }
                className="text-xs font-semibold text-[#C96F05] hover:underline"
              >
                + Add bullet item
              </button>
            </div>
          )}

          {block.type === "callout" && (
            <div className="space-y-2">
              <input
                type="text"
                value={block.title ?? ""}
                onChange={(e) => updateBlock(idx, { ...block, title: e.target.value })}
                placeholder="Callout title (e.g. Important notice:)"
                className="w-full min-h-[44px] rounded-lg border border-neutral-200 bg-white px-3 text-base sm:text-sm font-semibold outline-none focus:border-[#C96F05]"
              />
              <textarea
                rows={2}
                value={runsToText(block.runs)}
                onChange={(e) =>
                  updateBlock(idx, { ...block, runs: [{ text: e.target.value }] })
                }
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-base sm:text-sm outline-none focus:border-[#C96F05]"
              />
            </div>
          )}

          {block.type === "contact_card" && (
            <p className="rounded-lg bg-white border border-amber-200 px-3 py-2 text-xs text-neutral-700">
              Automatically displays live phone, WhatsApp, email, address, and website from{" "}
              <strong>Settings</strong>.
            </p>
          )}
        </div>
      ))}

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => addBlock("paragraph")}
          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-[#2B1D0E] hover:border-[#C96F05]"
        >
          <Plus className="h-3.5 w-3.5" /> Paragraph
        </button>
        <button
          type="button"
          onClick={() => addBlock("subheading")}
          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-[#2B1D0E] hover:border-[#C96F05]"
        >
          <Plus className="h-3.5 w-3.5" /> Subheading
        </button>
        <button
          type="button"
          onClick={() => addBlock("bullet_list")}
          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-[#2B1D0E] hover:border-[#C96F05]"
        >
          <Plus className="h-3.5 w-3.5" /> Bullet List
        </button>
        <button
          type="button"
          onClick={() => addBlock("callout")}
          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-[#2B1D0E] hover:border-[#C96F05]"
        >
          <Plus className="h-3.5 w-3.5" /> Notice Box
        </button>
        {allowContactCard && (
          <button
            type="button"
            onClick={() => addBlock("contact_card")}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-[#2B1D0E] hover:border-[#C96F05]"
          >
            <Plus className="h-3.5 w-3.5" /> Contact Card
          </button>
        )}
      </div>
    </div>
  );
}
