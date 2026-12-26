import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import { textLinkStyles } from "@/components/ui/TextLink";
import { format, type Dictionary } from "@/i18n";
import { intlLocale, type Locale } from "@/i18n/locales";

type PdfDownloadProps = {
  pdf: { src: string; lang?: Locale; bytes: number };
  locale: Locale;
  t: Dictionary["blog"]["pdf"];
};

/**
 * The post's PDF (a file in public/): "View PDF" opens it in a new tab in the browser's
 * own viewer (served inline, no download), "Download" saves it. Below, its size and, when
 * it is written in another language than the page, that language: "PDF · 128 kB · em inglês".
 */
export function PdfDownload({ pdf, locale, t }: PdfDownloadProps) {
  const size = new Intl.NumberFormat(intlLocale[locale], { style: "unit", unit: "kilobyte", maximumFractionDigits: 0 }).format(
    pdf.bytes / 1000,
  );
  const language =
    pdf.lang && pdf.lang !== locale ? new Intl.DisplayNames([intlLocale[locale]], { type: "language" }).of(pdf.lang) : undefined;

  return (
    <div className="mt-6 flex flex-col items-start gap-2">
      <div className="flex flex-wrap gap-3">
        <a href={pdf.src} target="_blank" rel="noopener" hrefLang={pdf.lang} type="application/pdf" className={textLinkStyles.pill}>
          <VisibilityOutlined aria-hidden="true" sx={{ fontSize: 16 }} />
          {t.view}
        </a>
        <a href={pdf.src} download hrefLang={pdf.lang} type="application/pdf" className={textLinkStyles.pill}>
          <FileDownloadOutlined aria-hidden="true" sx={{ fontSize: 16 }} />
          {t.download}
        </a>
      </div>
      <p className="font-mono text-label text-ink-secondary">
        {format(t.size, { size })}
        {language && ` · ${format(t.language, { language })}`}
      </p>
    </div>
  );
}
