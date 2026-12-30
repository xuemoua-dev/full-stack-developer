import Link from "next/link";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon } from "@/components/ui/icon";
import { cvPdfPath, pagePath, type Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getSite } from "@/lib/site";
import { cn } from "@/utils/cn";

type DownloadVariant = "primary" | "onPanel";

export function DownloadCvButton({ lang, variant = "primary" }: { lang: Lang; variant?: DownloadVariant }) {
  return (
    <a href={cvPdfPath(lang)} download={getSite(lang).cvFileName} className={buttonStyles(variant)}>
      <Icon name="download" />
      {getText(lang).cv.download}
    </a>
  );
}

/** Both CV actions, for use on the tinted panels. */
export function CvButtons({ lang, className }: { lang: Lang; className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <DownloadCvButton lang={lang} variant="onPanel" />
      <Link href={pagePath(lang, "cv")} className={buttonStyles("onPanelQuiet")}>
        <Icon name="document" />
        {getText(lang).cv.view}
      </Link>
    </div>
  );
}
