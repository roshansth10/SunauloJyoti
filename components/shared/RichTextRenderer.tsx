import Link from "next/link";
import { buildWhatsAppUrl, isSafeHref } from "@/lib/content/links";
import type { RichTextBlock, SiteSettingsData, TextRun } from "@/lib/content/types";

function renderRuns(runs: TextRun[], keyPrefix: string) {
  return runs.map((run, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (run.href && isSafeHref(run.href)) {
      const isExternal =
        run.external || run.href.startsWith("http://") || run.href.startsWith("https://");
      const content = run.bold ? <strong>{run.text}</strong> : run.text;

      if (isExternal) {
        return (
          <a
            key={key}
            href={run.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-orange hover:underline font-medium"
          >
            {content}
          </a>
        );
      }

      return (
        <Link
          key={key}
          href={run.href}
          className="text-brand-orange hover:underline font-medium"
        >
          {content}
        </Link>
      );
    }

    if (run.bold) {
      return (
        <strong key={key} className="font-medium text-brand-dark">
          {run.text}
        </strong>
      );
    }

    return <span key={key}>{run.text}</span>;
  });
}

export default function RichTextRenderer({
  blocks,
  settings,
  whatsappMessage,
}: {
  blocks: RichTextBlock[];
  settings?: SiteSettingsData;
  whatsappMessage?: string;
}) {
  return (
    <div className="space-y-3">
      {blocks.map((block, idx) => {
        if (block.type === "paragraph") {
          return <p key={idx}>{renderRuns(block.runs, `p-${idx}`)}</p>;
        }

        if (block.type === "subheading") {
          return (
            <h3 key={idx} className="font-semibold text-brand-dark pt-2">
              {block.text}
            </h3>
          );
        }

        if (block.type === "bullet_list") {
          return (
            <ul key={idx} className="list-disc pl-5 space-y-1.5">
              {block.items.map((itemRuns, itemIdx) => (
                <li key={itemIdx}>{renderRuns(itemRuns, `li-${idx}-${itemIdx}`)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === "callout") {
          return (
            <div
              key={idx}
              className="rounded-xl bg-amber-50/70 border border-amber-200/60 p-3.5 text-xs sm:text-sm text-amber-900 mt-3"
            >
              {block.title && <strong>{block.title} </strong>}
              {renderRuns(block.runs, `callout-${idx}`)}
            </div>
          );
        }

        if (block.type === "contact_card" && settings) {
          const waHref = buildWhatsAppUrl(
            settings.whatsappDigits,
            whatsappMessage || "Hello Jyoti Foods, I have an enquiry about your products."
          );
          return (
            <div
              key={idx}
              className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-5 space-y-2"
            >
              <p className={block.showBusinessPrefix ? "" : "font-semibold text-brand-dark"}>
                {block.showBusinessPrefix && (
                  <strong className="text-brand-dark">Business/brand: </strong>
                )}
                {block.businessLabel || `Jyoti Foods / ${settings.brandName}`}
              </p>
              <p>
                {block.showAddressPrefix && (
                  <strong className="text-brand-dark">Address: </strong>
                )}
                {settings.address}
              </p>
              <p>
                <strong className={block.showBusinessPrefix ? "text-brand-dark" : "font-normal"}>
                  Email:{" "}
                </strong>
                <a
                  href={`mailto:${settings.email}`}
                  className="text-brand-orange hover:underline font-medium"
                >
                  {settings.email}
                </a>
              </p>
              <p>
                <strong className={block.showBusinessPrefix ? "text-brand-dark" : "font-normal"}>
                  WhatsApp:{" "}
                </strong>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-orange hover:underline font-medium"
                >
                  {settings.phoneDisplay}
                </a>
              </p>
              {block.showWebsite !== false && (
                <p>
                  <strong className={block.showBusinessPrefix ? "text-brand-dark" : "font-normal"}>
                    Website:{" "}
                  </strong>
                  <a
                    href={settings.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-orange hover:underline font-medium"
                  >
                    {settings.websiteUrl}
                  </a>
                </p>
              )}
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
