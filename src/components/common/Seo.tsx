import { useEffect } from 'react';

interface SeoProps {
  title: string;
  description?: string;
  image?: string;
}

export function Seo({ title, description, image }: SeoProps) {
  useEffect(() => {
    const fullTitle = title.includes('Crave & Bake')
      ? title
      : `${title} — Crave & Bake`;
    document.title = fullTitle;

    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', description);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', description);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', fullTitle);

    if (image) {
      const ogImg = document.querySelector('meta[property="og:image"]');
      if (ogImg) ogImg.setAttribute('content', image);
    }
  }, [title, description, image]);

  return null;
}
