"use client";

import { FormEvent, useState } from "react";
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_DIGITS } from "@/lib/content/links";
import type { ContactFormData } from "@/lib/content/types";

type Status = "idle" | "submitting" | "success" | "error";

interface ContactFormProps {
  config?: ContactFormData;
  whatsappDigits?: string;
}

const DEFAULT_CONFIG: ContactFormData = {
  firstNamePlaceholder: "First Name *",
  lastNamePlaceholder: "Last Name *",
  emailPlaceholder: "Email *",
  phonePlaceholder: "Phone Number *",
  helpTopicLabel: "How can we help you?",
  helpTopicPlaceholder: "Select any option",
  helpTopics: [
    "Product Inquiry",
    "Bulk / Wholesale Order",
    "Distributorship Opportunity",
    "Feedback & Suggestions",
    "General Support",
  ],
  submitLabel: "Submit",
  submittingLabel: "Submitting...",
  successTitle: "Message sent",
  successMessage: "Thank you for reaching out — our team will get back to you soon.",
  errorMessage: "Could not send your message. Please check your connection and try again.",
  subjectLine: "New inquiry from Sunaulo Jyoti website",
  fromName: "Sunaulo Jyoti Website",
};

export default function ContactForm({
  config = DEFAULT_CONFIG,
  whatsappDigits = DEFAULT_WHATSAPP_DIGITS,
}: ContactFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    // Honeypot check
    if (formData.get("botcheck")) {
      setStatus("success");
      form.reset();
      return;
    }

    const fields = [
      { label: "First Name", value: formData.get("firstName") },
      { label: "Last Name", value: formData.get("lastName") },
      { label: "Email", value: formData.get("email") },
      { label: "Phone Number", value: formData.get("phone") },
      { label: config.helpTopicLabel, value: formData.get("helpTopic") },
    ];

    const message = fields
      .map((field) => `${field.label} - ${field.value}`)
      .join("\n");

    window.open(buildWhatsAppUrl(whatsappDigits, message), "_blank", "noopener,noreferrer");

    if (accessKey) {
      formData.append("access_key", accessKey);
    }

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        setStatus("success");
        form.reset();
      } else {
        setStatus("error");
        setErrorMessage(result.message || "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setErrorMessage(config.errorMessage);
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl2 bg-card-blue p-8 text-center">
        <h3 className="font-display text-lg font-semibold text-brand-dark">
          {config.successTitle}
        </h3>
        <p className="mt-2 text-sm text-neutral-600">{config.successMessage}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:gap-5">
      <input type="hidden" name="subject" value={config.subjectLine} />
      <input type="hidden" name="from_name" value={config.fromName} />
      <input
        type="checkbox"
        name="botcheck"
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />

      <div className="grid gap-3.5 sm:gap-5 sm:grid-cols-2">
        <div>
          <input
            id="firstName"
            name="firstName"
            type="text"
            placeholder={config.firstNamePlaceholder}
            required
            className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 sm:py-3.5 text-base sm:text-sm text-neutral-800 placeholder-neutral-400 outline-none transition-colors focus:border-brand-orange focus:ring-1 focus:ring-brand-orange"
          />
        </div>
        <div>
          <input
            id="lastName"
            name="lastName"
            type="text"
            placeholder={config.lastNamePlaceholder}
            required
            className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 sm:py-3.5 text-base sm:text-sm text-neutral-800 placeholder-neutral-400 outline-none transition-colors focus:border-brand-orange focus:ring-1 focus:ring-brand-orange"
          />
        </div>
      </div>

      <div className="grid gap-3.5 sm:gap-5 sm:grid-cols-2">
        <div>
          <input
            id="email"
            name="email"
            type="email"
            placeholder={config.emailPlaceholder}
            required
            className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 sm:py-3.5 text-base sm:text-sm text-neutral-800 placeholder-neutral-400 outline-none transition-colors focus:border-brand-orange focus:ring-1 focus:ring-brand-orange"
          />
        </div>
        <div>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder={config.phonePlaceholder}
            required
            className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 sm:py-3.5 text-base sm:text-sm text-neutral-800 placeholder-neutral-400 outline-none transition-colors focus:border-brand-orange focus:ring-1 focus:ring-brand-orange"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5 text-left">
        <label htmlFor="helpTopic" className="text-xs sm:text-sm font-semibold text-[#1E1E1E]">
          {config.helpTopicLabel}
        </label>
        <div className="relative">
          <select
            id="helpTopic"
            name="helpTopic"
            defaultValue=""
            required
            className="w-full appearance-none rounded-xl border border-neutral-200 bg-neutral-50/50 px-4 py-3 sm:py-3.5 text-base sm:text-sm text-neutral-700 outline-none transition-colors focus:border-brand-orange focus:bg-white focus:ring-1 focus:ring-brand-orange cursor-pointer"
          >
            <option value="" disabled>
              {config.helpTopicPlaceholder}
            </option>
            {config.helpTopics.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>
      </div>

      {status === "error" && (
        <p className="text-sm text-red-600 text-center">{errorMessage}</p>
      )}

      <div className="flex justify-center pt-2 sm:pt-4">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="w-full sm:w-64 min-h-[46px] rounded-xl bg-gradient-to-r from-[#EA8C1C] to-[#E07A0B] py-3 sm:py-3.5 px-8 text-center text-sm sm:text-base font-semibold text-white shadow-md transition-all duration-300 hover:from-[#D97706] hover:to-[#B45309] hover:shadow-lg disabled:opacity-60 transform hover:-translate-y-0.5"
        >
          {status === "submitting" ? config.submittingLabel : config.submitLabel}
        </button>
      </div>
    </form>
  );
}
