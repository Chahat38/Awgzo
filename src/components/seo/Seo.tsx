import { Helmet } from 'react-helmet-async';
import { DEFAULT_OG_IMAGE, OG_IMAGE_ALT, SITE_URL } from '../../data/seo';

export interface SeoProps {
  title: string;
  description: string;
  /** Path beginning with `/`, used for canonical and og:url. */
  path: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article' | 'product';
  /** Only set for genuinely non-indexable routes (preview / 404). */
  robots?: string;
}

/**
 * One place for the document head. Pages render this component; the app also
 * uses it for the static routes so every route has the same complete tag set.
 */
export function Seo({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt = OG_IMAGE_ALT,
  type = 'website',
  robots,
}: SeoProps) {
  const url = `${SITE_URL}${path === '/' ? '/' : path}`;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content="AWGZO" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={imageAlt} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={imageAlt} />

      {robots && <meta name="robots" content={robots} />}
    </Helmet>
  );
}
