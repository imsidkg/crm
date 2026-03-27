import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  href?: string;
  textClassName?: string;
  imgClassName?: string;
  showText?: boolean;
};

export function BrandLogo({
  href = "/",
  textClassName = "font-headline text-xl font-bold tracking-tighter text-slate-900 dark:text-slate-50",
  imgClassName = "h-8 w-8 shrink-0",
  showText = true,
}: BrandLogoProps) {
  const mark = (
    <Image
      src="/crm-logo.svg"
      alt="RelayCRM"
      width={40}
      height={40}
      className={imgClassName}
      priority
    />
  );

  const label = showText ? (
    <span className={textClassName}>RelayCRM</span>
  ) : null;

  if (!href) {
    return (
      <div className="flex items-center gap-2">
        {mark}
        {label}
      </div>
    );
  }

  return (
    <Link href={href} className="flex items-center gap-2">
      {mark}
      {label}
    </Link>
  );
}
