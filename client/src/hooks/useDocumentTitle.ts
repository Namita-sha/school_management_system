import { useEffect } from 'react';

const SITE = 'Greenfield School';

export default function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : SITE;
  }, [title]);
}