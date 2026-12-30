import Link from "next/link";
import { DownloadCvButton } from "@/components/shared/cv-buttons";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon } from "@/components/ui/icon";
import { CvPreviewLoader } from "@/features/resume/cv-preview-loader";
import { cvPdfPath, pagePath, type Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";

export function CvScreen({ lang }: { lang: Lang }) {
  const { title, back, loading, failed, retry, pageLabel } = getText(lang).cv;
  return (
    <div className="pt-20">
      <div className="mx-auto max-w-4xl px-3 pb-16 pt-10 sm:px-8 lg:pb-24">
        <div className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-5 px-2 sm:px-0">
          <h1 className="mr-auto text-4xl">{title}</h1>
          <Link href={pagePath(lang)} className={buttonStyles("secondary")}>
            <Icon name="back" />
            {back}
          </Link>
          <DownloadCvButton lang={lang} />
        </div>
        <CvPreviewLoader file={cvPdfPath(lang)} text={{ loading, failed, retry, pageLabel }} />
      </div>
    </div>
  );
}
