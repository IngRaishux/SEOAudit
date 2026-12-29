"use client";

import { Button, Input } from "@seo-optimizer/ui";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { toastError, toastSuccess, toastWarning } from "@/lib/toast";
import { useCurrentLanguage, useI18n } from "@/lib/i18n/useI18n";
import { formatMessage } from "@/lib/i18n/format";
import { takePendingSite } from "@/lib/free/pendingSite";

function CrawlerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n(useCurrentLanguage());

  const [url, setUrl] = useState("");
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [progress, setProgress] = useState({ processed: 0, total: 0 });

  // La organización activa llega siempre por ?org= desde el dashboard
  const organizationId = searchParams.get('org');

  // Sitio analizado gratis antes de registrarse: se propone una vez y no se lanza solo
  useEffect(() => {
    const pending = takePendingSite();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage no existe en el servidor
    if (pending) setUrl(pending);
  }, []);

  async function sendInfo(url: string) {
    if (!url) {
      toastError(t("crawler.emptyUrl"));
      return;
    }

    if (!organizationId) {
      toastError(t("crawler.noOrganization"));
      return;
    }

    try {
      const res = await fetch("/api/crawl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, organizationId }),
      });

      const data = await res.json();
      if (!res.ok) {
        toastError(data.error || t("crawler.startError"));
        return;
      }

      setJobId(data.jobId);
      setStatus("running");
    } catch (err) {
      toastError(err instanceof Error ? err.message : t("crawler.networkError"));
    }
  }

  useEffect(() => {
    if (!jobId || status === "completed" || status === "failed") return;

    const interval = setInterval(async () => {
      const res = await fetch(`/api/crawl/${jobId}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        clearInterval(interval);
        setStatus("failed");
        toastError(data.error || t("crawler.progressError"));
        return;
      }
      setStatus(data.status);
      setProgress({ processed: data.processed, total: data.total });

      if (data.status === "completed") {
        clearInterval(interval);
        if (data.truncated) {
          toastWarning(formatMessage(t("crawler.partialDone"), { crawled: data.processed, total: data.total }));
        } else {
          toastSuccess(t("crawler.done"));
        }
        router.push(`/sites/${data.siteId}`);
      } else if (data.status === "failed") {
        clearInterval(interval);
        toastError(data.error || t("crawler.failed"));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [jobId, status, router, t]);

  const isRunning = status === "running" || status === "queued";

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-zinc-50 font-sans border border-amber-700 dark:bg-black">
      <div className="py-10">
        <h1 className="text-2xl font-bold">{t("crawler.prompt")}</h1>
      </div>

      <main className="w-full max-w-xl h-auto p-1.5 flex flex-row justify-center gap-8 items-center rounded-lg border shadow-md p-3">
        <Input
          className="flex bg-mist-200 grow-2 justify-center"
          placeholder={t("crawler.prompt")}
          onChange={(e) => setUrl(e.target.value)}
          value={url}
          disabled={isRunning}
        />
        <Button
          className="px-9"
          variant="primary"
          onClick={() => sendInfo(url)}
          disabled={isRunning}
        >
          {isRunning ? t("crawler.processing") : t("crawler.search")}
        </Button>
      </main>

      {isRunning && (
        <div className="mt-6 text-sm text-zinc-600">
          {progress.total > 0
            ? formatMessage(t("crawler.progressCount"), progress)
            : t("crawler.findingSitemap")}
        </div>
      )}
    </div>
  );
}

export default function CrawlerPage() {
  const { t } = useI18n(useCurrentLanguage());
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">{t("common.loading")}</div>}>
      <CrawlerContent />
    </Suspense>
  );
}
