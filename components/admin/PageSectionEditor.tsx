"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  LegalSection,
  PaymentPartner,
  ProcessStep,
  RichTextBlock,
  WhyChooseFeature,
} from "@/lib/content/types";
import MediaPickerModal from "./MediaPickerModal";
import RichTextEditor from "./RichTextEditor";

function Field({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  placeholder,
  helper,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  helper?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-semibold text-[#2B1D0E]">{label}</label>
      {multiline ? (
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-base sm:text-sm leading-relaxed outline-none focus:border-[#C96F05]"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-base sm:text-sm outline-none focus:border-[#C96F05]"
        />
      )}
      {helper && <p className="text-[11px] text-neutral-500">{helper}</p>}
    </div>
  );
}

function ImageField({
  label,
  url,
  alt,
  onPickUrl,
  onAltChange,
  helper,
}: {
  label: string;
  url: string;
  alt?: string;
  onPickUrl: () => void;
  onAltChange?: (val: string) => void;
  helper?: string;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-[#FAF7F0]/60 p-3 space-y-2.5">
      <span className="block text-xs font-semibold text-[#2B1D0E]">{label}</span>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-white">
          {url ? (
            <Image src={url} alt={alt || label} fill sizes="128px" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-neutral-400">
              <ImageIcon className="h-6 w-6" />
            </div>
          )}
        </div>
        <div className="flex-1 w-full space-y-2">
          <button
            type="button"
            onClick={onPickUrl}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#2B1D0E] px-3.5 text-xs font-semibold text-white"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>{url ? "Replace / Upload" : "Choose Image"}</span>
          </button>
          {onAltChange && (
            <input
              type="text"
              value={alt ?? ""}
              onChange={(e) => onAltChange(e.target.value)}
              placeholder="Alt text (accessibility)"
              className="w-full min-h-[40px] rounded-lg border border-neutral-300 bg-white px-2.5 text-base sm:text-xs outline-none focus:border-[#C96F05]"
            />
          )}
        </div>
      </div>
      {helper && <p className="text-[11px] text-amber-900 bg-amber-50 rounded-lg px-2.5 py-1.5 border border-amber-200">{helper}</p>}
    </div>
  );
}

export default function PageSectionEditor({
  sectionId,
  data,
  onChange,
}: {
  sectionId: string;
  data: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
}) {
  const [pickerCallback, setPickerCallback] = useState<((url: string) => void) | null>(null);

  const str = (k: string) => (typeof data[k] === "string" ? (data[k] as string) : "");
  const set = (k: string, v: unknown) => onChange({ ...data, [k]: v });

  let content: React.ReactNode = null;

  if (sectionId === "home:promo" || sectionId === "products:promo") {
    content = (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 space-y-2">
        <p>
          This banner shares the <strong>First Online Order Offer</strong> across both{" "}
          <strong>Home</strong> and <strong>Products</strong>. Use the visibility switch above
          to hide or show it on this page.
        </p>
        <Link
          href="/admin/promotions"
          className="inline-flex min-h-[40px] items-center rounded-lg bg-[#C96F05] px-3.5 text-xs font-semibold text-white"
        >
          Edit Shared Offer →
        </Link>
      </div>
    );
  } else if (sectionId === "products:new_arrival") {
    content = (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 space-y-2">
        <p>
          Manage the <strong>New Arrival (Special Black Pepper)</strong> campaign copy,
          image, WhatsApp message, and optional linked product in Promotions.
        </p>
        <Link
          href="/admin/promotions"
          className="inline-flex min-h-[40px] items-center rounded-lg bg-[#C96F05] px-3.5 text-xs font-semibold text-white"
        >
          Edit New Arrival Campaign →
        </Link>
      </div>
    );
  } else if (sectionId === "home:hero") {
    content = (
      <div className="space-y-3">
        <Field label="Main Heading" value={str("heading")} onChange={(v) => set("heading", v)} />
        <Field label="Nepali Subtitle" value={str("nepaliSubtitle")} onChange={(v) => set("nepaliSubtitle", v)} />
        <Field label="Description" value={str("description")} onChange={(v) => set("description", v)} multiline />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Button Label" value={str("ctaLabel")} onChange={(v) => set("ctaLabel", v)} />
          <Field label="Button Link" value={str("ctaHref")} onChange={(v) => set("ctaHref", v)} />
        </div>
        <ImageField
          label="Hero Product Group Image (used on both mobile & desktop)"
          url={str("imageUrl")}
          alt={str("imageAlt")}
          onAltChange={(v) => set("imageAlt", v)}
          onPickUrl={() => setPickerCallback(() => (url: string) => set("imageUrl", url))}
          helper="Note: Heroproducts1.png is a flattened artwork image. Adding or editing products in the Catalogue does not automatically change embedded product packets inside this hero image — upload an updated artwork here whenever needed."
        />
      </div>
    );
  } else if (
    sectionId === "home:signature" ||
    sectionId === "home:featured_products" ||
    sectionId === "products:categories" ||
    sectionId === "products:featured" ||
    sectionId === "products:bestsellers"
  ) {
    content = (
      <div className="space-y-3">
        <Field label="Section Title" value={str("title")} onChange={(v) => set("title", v)} />
        {(sectionId === "home:signature" ||
          sectionId === "home:featured_products" ||
          sectionId === "products:categories") && (
          <Field
            label="Subtitle (Nepali or English)"
            value={str("subtitle")}
            onChange={(v) => set("subtitle", v)}
          />
        )}
        {(sectionId === "home:featured_products" || sectionId === "products:featured") && (
          <Field
            label="Description"
            value={str("description")}
            onChange={(v) => set("description", v)}
            multiline
          />
        )}
        {sectionId === "home:signature" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="View More Button Label" value={str("viewMoreLabel")} onChange={(v) => set("viewMoreLabel", v)} />
            <Field label="View More Link" value={str("viewMoreHref")} onChange={(v) => set("viewMoreHref", v)} />
          </div>
        )}
        <p className="text-[11px] text-neutral-500">
          To change which products appear in this section, edit those products in{" "}
          <Link href="/admin/products" className="text-[#C96F05] underline">
            Products
          </Link>
          .
        </p>
      </div>
    );
  } else if (sectionId === "home:why_choose_us") {
    const features = (Array.isArray(data.features) ? data.features : []) as WhyChooseFeature[];
    content = (
      <div className="space-y-4">
        <Field label="Section Title" value={str("title")} onChange={(v) => set("title", v)} />
        <Field label="Description" value={str("description")} onChange={(v) => set("description", v)} multiline />
        <div className="space-y-3">
          {features.map((f, idx) => (
            <div key={idx} className="rounded-xl border border-neutral-200 bg-[#FAF7F0]/60 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#C96F05]">Card {idx + 1}</span>
                {features.length > 1 && (
                  <button
                    type="button"
                    onClick={() => set("features", features.filter((_, i) => i !== idx))}
                    className="text-xs text-red-600"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <Field
                  label="Icon (emoji)"
                  value={f.icon}
                  onChange={(v) => {
                    const copy = [...features];
                    copy[idx] = { ...f, icon: v };
                    set("features", copy);
                  }}
                />
                <Field
                  label="Title"
                  value={f.title}
                  onChange={(v) => {
                    const copy = [...features];
                    copy[idx] = { ...f, title: v };
                    set("features", copy);
                  }}
                />
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#2B1D0E]">Card Tint</label>
                  <select
                    value={f.bgClass}
                    onChange={(e) => {
                      const copy = [...features];
                      copy[idx] = { ...f, bgClass: e.target.value as WhyChooseFeature["bgClass"] };
                      set("features", copy);
                    }}
                    className="w-full min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-base sm:text-sm"
                  >
                    <option value="bg-card-yellow">Warm Yellow</option>
                    <option value="bg-card-blue">Soft Blue</option>
                    <option value="bg-card-pink">Soft Pink</option>
                  </select>
                </div>
              </div>
              <Field
                label="Description"
                value={f.description}
                onChange={(v) => {
                  const copy = [...features];
                  copy[idx] = { ...f, description: v };
                  set("features", copy);
                }}
              />
            </div>
          ))}
          {features.length < 6 && (
            <button
              type="button"
              onClick={() =>
                set("features", [
                  ...features,
                  { icon: "✨", title: "New Benefit", description: "", bgClass: "bg-card-yellow" },
                ])
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-neutral-300 px-3 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add Feature Card
            </button>
          )}
        </div>
      </div>
    );
  } else if (sectionId === "home:lifestyle") {
    content = (
      <ImageField
        label="Lifestyle Banner Image"
        url={str("imageUrl")}
        alt={str("imageAlt")}
        onAltChange={(v) => set("imageAlt", v)}
        onPickUrl={() => setPickerCallback(() => (url: string) => set("imageUrl", url))}
      />
    );
  } else if (sectionId === "home:payment_partners") {
    const partners = (Array.isArray(data.partners) ? data.partners : []) as PaymentPartner[];
    content = (
      <div className="space-y-4">
        <Field label="Heading" value={str("heading")} onChange={(v) => set("heading", v)} />
        <div className="space-y-3">
          {partners.map((pt, idx) => (
            <div key={idx} className="rounded-xl border border-neutral-200 bg-[#FAF7F0]/60 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2B1D0E]">{pt.name || `Partner ${idx + 1}`}</span>
                <button
                  type="button"
                  onClick={() => set("partners", partners.filter((_, i) => i !== idx))}
                  className="text-xs text-red-600"
                >
                  Remove
                </button>
              </div>
              <Field
                label="Partner Name"
                value={pt.name}
                onChange={(v) => {
                  const copy = [...partners];
                  copy[idx] = { ...pt, name: v };
                  set("partners", copy);
                }}
              />
              <ImageField
                label="Logo Image"
                url={pt.src}
                onPickUrl={() =>
                  setPickerCallback(() => (url: string) => {
                    const copy = [...partners];
                    copy[idx] = { ...pt, src: url };
                    set("partners", copy);
                  })
                }
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              set("partners", [...partners, { name: "New Partner", src: "/images/logo.png", width: 400, height: 180 }])
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-neutral-300 px-3 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Add Payment Partner
          </button>
        </div>
      </div>
    );
  } else if (sectionId === "about:hero") {
    content = (
      <div className="space-y-3">
        <Field label="Heading" value={str("heading")} onChange={(v) => set("heading", v)} />
        <Field label="Subtitle" value={str("subtitle")} onChange={(v) => set("subtitle", v)} />
        <Field label="Description" value={str("description")} onChange={(v) => set("description", v)} multiline />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Button Label" value={str("ctaLabel")} onChange={(v) => set("ctaLabel", v)} />
          <Field label="Button Link" value={str("ctaHref")} onChange={(v) => set("ctaHref", v)} />
        </div>
        <ImageField
          label="Background Image"
          url={str("backgroundImage")}
          alt={str("backgroundAlt")}
          onAltChange={(v) => set("backgroundAlt", v)}
          onPickUrl={() => setPickerCallback(() => (url: string) => set("backgroundImage", url))}
        />
      </div>
    );
  } else if (sectionId === "about:process") {
    const steps = (Array.isArray(data.steps) ? data.steps : []) as ProcessStep[];
    const moveStep = (index: number, dir: -1 | 1) => {
      const target = index + dir;
      if (target < 0 || target >= steps.length) return;
      const copy = [...steps];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      set("steps", copy);
    };
    content = (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Heading" value={str("heading")} onChange={(v) => set("heading", v)} />
          <Field label="Subtitle" value={str("subtitle")} onChange={(v) => set("subtitle", v)} />
          <Field label="End Badge Label" value={str("endBadgeLabel")} onChange={(v) => set("endBadgeLabel", v)} />
        </div>
        <p className="text-[11px] text-neutral-500">
          The animated dotted line automatically recalculates when you add, remove, reorder, or edit steps.
        </p>
        <div className="space-y-3">
          {steps.map((step, idx) => (
            <div key={step.id || idx} className="rounded-xl border border-neutral-200 bg-[#FAF7F0]/60 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#C96F05]">
                  Step {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="flex gap-1">
                  <button type="button" onClick={() => moveStep(idx, -1)} disabled={idx === 0} className="flex h-9 w-9 items-center justify-center rounded-lg border bg-white disabled:opacity-30">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => moveStep(idx, 1)} disabled={idx === steps.length - 1} className="flex h-9 w-9 items-center justify-center rounded-lg border bg-white disabled:opacity-30">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => set("steps", steps.filter((_, i) => i !== idx))} className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <Field
                label="Step Title"
                value={step.title}
                onChange={(v) => {
                  const copy = [...steps];
                  copy[idx] = { ...step, title: v };
                  set("steps", copy);
                }}
              />
              <Field
                label="Step Description"
                value={step.description}
                multiline
                rows={2}
                onChange={(v) => {
                  const copy = [...steps];
                  copy[idx] = { ...step, description: v };
                  set("steps", copy);
                }}
              />
              <ImageField
                label="Step Image"
                url={step.imageUrl}
                alt={step.imageAlt}
                onAltChange={(v) => {
                  const copy = [...steps];
                  copy[idx] = { ...step, imageAlt: v };
                  set("steps", copy);
                }}
                onPickUrl={() =>
                  setPickerCallback(() => (url: string) => {
                    const copy = [...steps];
                    copy[idx] = { ...step, imageUrl: url };
                    set("steps", copy);
                  })
                }
              />
            </div>
          ))}
          {steps.length < 12 && (
            <button
              type="button"
              onClick={() =>
                set("steps", [
                  ...steps,
                  {
                    id: `step-${Date.now()}`,
                    title: "New Step",
                    description: "",
                    imageUrl: "/images/about1.jpeg",
                    imageAlt: "",
                  },
                ])
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-neutral-300 px-3 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add Process Step
            </button>
          )}
        </div>
      </div>
    );
  } else if (sectionId === "about:mission_vision") {
    content = (
      <div className="space-y-3">
        <Field label="Heading" value={str("heading")} onChange={(v) => set("heading", v)} />
        <Field label="Subtitle" value={str("subtitle")} onChange={(v) => set("subtitle", v)} multiline rows={2} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-neutral-200 bg-[#DEF2E4]/40 p-3">
            <Field label="Vision Title" value={str("visionTitle")} onChange={(v) => set("visionTitle", v)} />
            <Field label="Vision Text" value={str("visionDescription")} onChange={(v) => set("visionDescription", v)} multiline rows={4} />
          </div>
          <div className="space-y-2 rounded-xl border border-neutral-200 bg-[#FDE7ED]/40 p-3">
            <Field label="Mission Title" value={str("missionTitle")} onChange={(v) => set("missionTitle", v)} />
            <Field label="Mission Text" value={str("missionDescription")} onChange={(v) => set("missionDescription", v)} multiline rows={4} />
          </div>
        </div>
      </div>
    );
  } else if (sectionId === "about:promise") {
    const paragraphs = (Array.isArray(data.paragraphs) ? data.paragraphs : []) as string[];
    content = (
      <div className="space-y-3">
        <Field label="Heading" value={str("heading")} onChange={(v) => set("heading", v)} />
        <ImageField
          label="Promise Image"
          url={str("imageUrl")}
          alt={str("imageAlt")}
          onAltChange={(v) => set("imageAlt", v)}
          onPickUrl={() => setPickerCallback(() => (url: string) => set("imageUrl", url))}
        />
        <div className="space-y-2">
          {paragraphs.map((p, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#2B1D0E]">Paragraph {idx + 1}</label>
                {paragraphs.length > 1 && (
                  <button type="button" onClick={() => set("paragraphs", paragraphs.filter((_, i) => i !== idx))} className="text-xs text-red-600">
                    Remove
                  </button>
                )}
              </div>
              <textarea
                rows={3}
                value={p}
                onChange={(e) => {
                  const copy = [...paragraphs];
                  copy[idx] = e.target.value;
                  set("paragraphs", copy);
                }}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-base sm:text-sm"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => set("paragraphs", [...paragraphs, ""])}
            className="text-xs font-semibold text-[#C96F05] hover:underline"
          >
            + Add Paragraph
          </button>
        </div>
      </div>
    );
  } else if (sectionId === "testimonials:hero" || sectionId === "testimonials:featured") {
    content = (
      <div className="space-y-3">
        <Field
          label="Screen-reader Heading"
          value={str(sectionId === "testimonials:hero" ? "srTitle" : "srHeading")}
          onChange={(v) => set(sectionId === "testimonials:hero" ? "srTitle" : "srHeading", v)}
        />
        <ImageField
          label="Banner Image"
          url={str("imageUrl")}
          alt={str("imageAlt")}
          onAltChange={(v) => set("imageAlt", v)}
          onPickUrl={() => setPickerCallback(() => (url: string) => set("imageUrl", url))}
        />
        <p className="text-[11px] text-neutral-500">
          Manage individual customer reviews in{" "}
          <Link href="/admin/testimonials" className="text-[#C96F05] underline">
            Testimonials
          </Link>
          .
        </p>
      </div>
    );
  } else if (sectionId === "testimonials:carousel") {
    content = <Field label="Section Heading" value={str("heading")} onChange={(v) => set("heading", v)} />;
  } else if (sectionId === "testimonials:cta") {
    content = (
      <div className="space-y-3">
        <Field label="Heading" value={str("heading")} onChange={(v) => set("heading", v)} />
        <Field label="Description" value={str("description")} onChange={(v) => set("description", v)} multiline />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Button Label" value={str("ctaLabel")} onChange={(v) => set("ctaLabel", v)} />
          <Field label="Button Link" value={str("ctaHref")} onChange={(v) => set("ctaHref", v)} />
        </div>
        <ImageField
          label="Founder / CTA Image"
          url={str("imageUrl")}
          alt={str("imageAlt")}
          onAltChange={(v) => set("imageAlt", v)}
          onPickUrl={() => setPickerCallback(() => (url: string) => set("imageUrl", url))}
        />
      </div>
    );
  } else if (sectionId === "contact:banner") {
    content = (
      <div className="space-y-3">
        <Field label="Card Heading" value={str("heading")} onChange={(v) => set("heading", v)} />
        <ImageField
          label="Top Banner Image"
          url={str("imageUrl")}
          alt={str("imageAlt")}
          onAltChange={(v) => set("imageAlt", v)}
          onPickUrl={() => setPickerCallback(() => (url: string) => set("imageUrl", url))}
        />
      </div>
    );
  } else if (sectionId === "contact:form") {
    const topics = (Array.isArray(data.helpTopics) ? data.helpTopics : []) as string[];
    content = (
      <div className="space-y-3">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 leading-relaxed">
          <strong>Important:</strong> Contact form email delivery uses your{" "}
          <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY</code>{" "}
          environment variable. Changing the displayed email in Settings does{" "}
          <strong>not</strong> change which inbox receives Web3Forms submissions.
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="First Name Placeholder" value={str("firstNamePlaceholder")} onChange={(v) => set("firstNamePlaceholder", v)} />
          <Field label="Last Name Placeholder" value={str("lastNamePlaceholder")} onChange={(v) => set("lastNamePlaceholder", v)} />
          <Field label="Email Placeholder" value={str("emailPlaceholder")} onChange={(v) => set("emailPlaceholder", v)} />
          <Field label="Phone Placeholder" value={str("phonePlaceholder")} onChange={(v) => set("phonePlaceholder", v)} />
          <Field label="Help Topic Label" value={str("helpTopicLabel")} onChange={(v) => set("helpTopicLabel", v)} />
          <Field label="Dropdown Placeholder" value={str("helpTopicPlaceholder")} onChange={(v) => set("helpTopicPlaceholder", v)} />
          <Field label="Submit Button Label" value={str("submitLabel")} onChange={(v) => set("submitLabel", v)} />
          <Field label="Submitting Label" value={str("submittingLabel")} onChange={(v) => set("submittingLabel", v)} />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#2B1D0E]">Dropdown Help Topics</label>
          {topics.map((topic, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                value={topic}
                onChange={(e) => {
                  const copy = [...topics];
                  copy[idx] = e.target.value;
                  set("helpTopics", copy);
                }}
                className="flex-1 min-h-[42px] rounded-xl border border-neutral-300 px-3 text-base sm:text-sm"
              />
              {topics.length > 1 && (
                <button
                  type="button"
                  onClick={() => set("helpTopics", topics.filter((_, i) => i !== idx))}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => set("helpTopics", [...topics, "New Topic"])}
            className="text-xs font-semibold text-[#C96F05] hover:underline"
          >
            + Add Topic
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Success Title" value={str("successTitle")} onChange={(v) => set("successTitle", v)} />
          <Field label="Email Subject Line" value={str("subjectLine")} onChange={(v) => set("subjectLine", v)} />
        </div>
        <Field label="Success Message" value={str("successMessage")} onChange={(v) => set("successMessage", v)} />
        <Field label="Network Error Message" value={str("errorMessage")} onChange={(v) => set("errorMessage", v)} />
      </div>
    );
  } else if (sectionId === "contact:map") {
    content = (
      <div className="space-y-3">
        <Field
          label="Google Maps Embed URL"
          value={str("embedUrl")}
          onChange={(v) => set("embedUrl", v)}
          helper="Only trusted https://www.google.com/maps/embed?... URLs are accepted."
        />
        <Field label="Accessible Map Title" value={str("title")} onChange={(v) => set("title", v)} />
      </div>
    );
  } else if (sectionId === "help-faq:header") {
    const intros = (Array.isArray(data.introParagraphs) ? data.introParagraphs : []) as string[];
    content = (
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Badge" value={str("badge")} onChange={(v) => set("badge", v)} />
          <Field label="Last Updated" value={str("lastUpdated")} onChange={(v) => set("lastUpdated", v)} />
        </div>
        <Field label="Page Title" value={str("title")} onChange={(v) => set("title", v)} />
        {intros.map((p, idx) => (
          <Field
            key={idx}
            label={`Intro Paragraph ${idx + 1}`}
            value={p}
            multiline
            onChange={(v) => {
              const copy = [...intros];
              copy[idx] = v;
              set("introParagraphs", copy);
            }}
          />
        ))}
      </div>
    );
  } else if (sectionId === "help-faq:support") {
    content = (
      <div className="space-y-3">
        <Field label="Card Heading" value={str("heading")} onChange={(v) => set("heading", v)} />
        <Field label="Description" value={str("description")} onChange={(v) => set("description", v)} multiline />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="WhatsApp Button Label" value={str("whatsappCtaLabel")} onChange={(v) => set("whatsappCtaLabel", v)} />
          <Field label="Email Button Label" value={str("emailCtaLabel")} onChange={(v) => set("emailCtaLabel", v)} />
          <Field label="Contact Form Link Label" value={str("contactFormCtaLabel")} onChange={(v) => set("contactFormCtaLabel", v)} />
          <Field label="WhatsApp Pre-filled Message" value={str("whatsappMessage")} onChange={(v) => set("whatsappMessage", v)} />
        </div>
      </div>
    );
  } else if (sectionId === "privacy-policy:document" || sectionId === "terms-and-conditions:document") {
    const sections = (Array.isArray(data.sections) ? data.sections : []) as LegalSection[];
    const introBlocks = (Array.isArray(data.introBlocks) ? data.introBlocks : []) as RichTextBlock[];
    content = (
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Badge" value={str("badge")} onChange={(v) => set("badge", v)} />
          <Field label="Document Title" value={str("title")} onChange={(v) => set("title", v)} />
          <Field label="Effective Date" value={str("effectiveDate")} onChange={(v) => set("effectiveDate", v)} />
          <Field label="Last Updated" value={str("lastUpdated")} onChange={(v) => set("lastUpdated", v)} />
        </div>
        <Field
          label="WhatsApp Enquiry Message"
          value={str("whatsappMessage")}
          onChange={(v) => set("whatsappMessage", v)}
        />
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-[#2B1D0E]">Intro Content</h3>
          <RichTextEditor
            blocks={introBlocks}
            onChange={(next) => set("introBlocks", next)}
          />
        </div>
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[#2B1D0E]">Document Sections ({sections.length})</h3>
          {sections.map((sec, idx) => (
            <details
              key={sec.id}
              className="rounded-xl border border-neutral-200 bg-white overflow-hidden"
            >
              <summary className="flex min-h-[48px] cursor-pointer items-center justify-between px-4 py-2 text-sm font-semibold text-[#2B1D0E] bg-[#FAF7F0]/60">
                <span>{sec.title}</span>
              </summary>
              <div className="p-4 space-y-3 border-t border-neutral-100">
                <Field
                  label="Section Title"
                  value={sec.title}
                  onChange={(v) => {
                    const copy = [...sections];
                    copy[idx] = { ...sec, title: v };
                    set("sections", copy);
                  }}
                />
                <RichTextEditor
                  blocks={sec.blocks}
                  allowContactCard
                  onChange={(nextBlocks) => {
                    const copy = [...sections];
                    copy[idx] = { ...sec, blocks: nextBlocks };
                    set("sections", copy);
                  }}
                />
              </div>
            </details>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      {content}
      <MediaPickerModal
        open={pickerCallback !== null}
        kind="image"
        onSelect={(url) => {
          if (pickerCallback) pickerCallback(url);
          setPickerCallback(null);
        }}
        onClose={() => setPickerCallback(null)}
      />
    </>
  );
}
