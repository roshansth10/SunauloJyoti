import RichTextRenderer from "@/components/shared/RichTextRenderer";
import type { PublicLegalPageData } from "@/lib/content/types";

export default function LegalPageView({ data }: { data: PublicLegalPageData }) {
  const { document: doc, settings, documentVisible } = data;

  if (!documentVisible) {
    return (
      <div className="bg-[#FAF9F5] py-16 container-px mx-auto max-w-4xl text-center text-neutral-600">
        This page is currently hidden.
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F5] py-10 sm:py-16 md:py-20">
      <div className="container-px mx-auto max-w-4xl">
        {/* Header Block */}
        <div className="rounded-2xl sm:rounded-3xl bg-white p-6 sm:p-10 md:p-12 shadow-sm border border-black/5 mb-8">
          {doc.badge && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-cream border border-brand-orange/20 text-brand-orange text-xs font-semibold tracking-wide uppercase mb-4">
              {doc.badge}
            </div>
          )}
          <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-brand-dark tracking-tight">
            {doc.title}
          </h1>
          {(doc.effectiveDate || doc.lastUpdated) && (
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs sm:text-sm font-medium text-neutral-600">
              {doc.effectiveDate && (
                <span>
                  <strong className="text-brand-dark">Effective Date:</strong>{" "}
                  {doc.effectiveDate}
                </span>
              )}
              {doc.effectiveDate && doc.lastUpdated && (
                <span className="hidden sm:inline text-neutral-300">•</span>
              )}
              {doc.lastUpdated && (
                <span>
                  <strong className="text-brand-dark">Last Updated:</strong>{" "}
                  {doc.lastUpdated}
                </span>
              )}
            </div>
          )}

          {doc.introBlocks?.length > 0 && (
            <div className="mt-6 text-sm sm:text-base leading-relaxed text-neutral-700 pt-6 border-t border-neutral-100">
              <RichTextRenderer
                blocks={doc.introBlocks}
                settings={settings}
                whatsappMessage={doc.whatsappMessage}
              />
            </div>
          )}
        </div>

        {/* Table of Contents */}
        {doc.sections?.length > 0 && (
          <nav
            aria-label="Table of contents"
            className="rounded-2xl bg-white p-5 sm:p-6 shadow-sm border border-black/5 mb-8"
          >
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-brand-dark mb-3">
              {doc.tocTitle || "Table of Contents"}
            </h2>
            <ol className="grid gap-2 sm:grid-cols-2 text-xs sm:text-sm text-neutral-700">
              {doc.sections.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="hover:text-brand-orange transition-colors inline-block py-0.5"
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Content Body */}
        <div className="rounded-2xl sm:rounded-3xl bg-white p-6 sm:p-10 md:p-12 shadow-sm border border-black/5 space-y-10 text-neutral-700 text-sm sm:text-base leading-relaxed">
          {doc.sections?.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-brand-dark pb-2 border-b border-black/10">
                {section.title}
              </h2>
              <RichTextRenderer
                blocks={section.blocks}
                settings={settings}
                whatsappMessage={doc.whatsappMessage}
              />
              {section.footerNote && (
                <p className="text-xs sm:text-sm text-neutral-500 italic">
                  {section.footerNote}
                </p>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
