'use client';

import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Button,
} from "@seo-optimizer/ui";
import { Dispatch, SetStateAction } from "react";
import { useSession } from "next-auth/react";
import { generateSEOSuggestions, type SEOSuggestion } from "@/lib/generateSEOSuggestions";
import { toastError, toastErrorWithRetry } from "@/lib/toast";
import { useCurrentLanguage, useI18n } from "@/lib/i18n/useI18n";

type DialogSugestionProps = {
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  onSuggestionsGenerated: (suggestions: SEOSuggestion) => void;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  pageData: {
    url: string;
    title: string | null;
    description: string | null;
    wordCount: number;
  };
  organizationName: string;
  siteId: string;
};

const DialogSugestion = ({ setIsOpen, onSuggestionsGenerated, pageData, setIsLoading, organizationName, siteId }: DialogSugestionProps) => {
  const { data: session } = useSession();
  const { t } = useI18n(useCurrentLanguage());
  const [descriptionStart, descriptionEnd] = t('suggestionPage.dialog.description').split('{organization}');

  const handleGenerateAndSave = async () => {
    if (!session?.user?.organizations || session.user.organizations.length === 0) {
      toastError(t('suggestionPage.organizationError'));
      return;
    }

    setIsOpen(false);
    setIsLoading(true);

    try {
      const result = await generateSEOSuggestions({
        url: pageData.url,
        title: pageData.title,
        description: pageData.description,
        wordCount: pageData.wordCount,
        accountName: organizationName,
      }, siteId);

      if (result.ok) {
        onSuggestionsGenerated(result.suggestion);
        return;
      }
      if (result.retryable) toastErrorWithRetry(result.error, handleGenerateAndSave);
      else toastError(result.error);
    } catch (err) {
      // Fallo de red o de la propia acción: también se puede reintentar
      console.error('Error generating SEO suggestions:', err);
      toastErrorWithRetry(t('suggestionPage.dialog.error'), handleGenerateAndSave);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{t('suggestionPage.dialog.title')}</DialogTitle>
        <DialogDescription className="mt-1 text-sm leading-6">
          {descriptionStart}<span className="font-semibold">{organizationName}</span>{descriptionEnd}
        </DialogDescription>
      </DialogHeader>

      <DialogFooter className="mt-6">
        <DialogClose asChild>
          <Button
            className="mt-2 w-full sm:mt-0 sm:w-fit"
            variant="neutral"
          >
            {t('common.cancel')}
          </Button>
        </DialogClose>
        <Button
          className="px-4 py-2 rounded-md hover:primary-content disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          onClick={handleGenerateAndSave}
        >
          {t('suggestionPage.dialog.submit')}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};

export default DialogSugestion;
