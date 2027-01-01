import Image from "next/image";
import Button from "./Button";
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_DIGITS } from "@/lib/content/links";

type ProductCardProps = {
  image: string;
  alt?: string;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
  ctaIsExternal?: boolean;
  whatsappDigits?: string;
};

export default function ProductCard({
  image,
  alt,
  title,
  description,
  ctaLabel = "Order Now",
  ctaHref,
  ctaIsExternal = true,
  whatsappDigits = DEFAULT_WHATSAPP_DIGITS,
}: ProductCardProps) {
  const orderHref =
    ctaHref ||
    buildWhatsAppUrl(
      whatsappDigits,
      `Hey, I would like to order ${title} from Sunaulo Jyoti`
    );

  return (
    <div className="flex flex-col overflow-hidden rounded-xl2 bg-brand-cream/60 shadow-sm ring-1 ring-black/5">
      <div className="relative aspect-[4/3] w-full bg-white">
        <Image
          src={image}
          alt={alt || title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <h3 className="font-display text-lg font-semibold text-brand-dark">
          {title}
        </h3>
        <p className="flex-1 text-sm leading-relaxed text-neutral-500">
          {description}
        </p>
        <Button
          href={orderHref}
          target={ctaIsExternal ? "_blank" : undefined}
          className="self-start px-5 py-2 text-xs min-h-[40px]"
        >
          {ctaLabel}
        </Button>
      </div>
    </div>
  );
}
