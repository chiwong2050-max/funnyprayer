'use client';

type PieSideImageProps = {
  src: string;
  alt: string;
};

// The server-generated 800x500 WebP side card. If the image is missing the
// figure hides itself, so a page whose card is not rendered yet never shows a
// broken-image icon or an empty gap.
export function PieSideImage({ src, alt }: PieSideImageProps) {
  return (
    <figure className="pie-side" style={{ margin: '0 0 1rem' }}>
      <img
        src={src}
        width={800}
        height={500}
        decoding="async"
        fetchPriority="high"
        alt={alt}
        style={{ width: '100%', height: 'auto', borderRadius: 14, display: 'block' }}
        onError={(event) => {
          const figure = event.currentTarget.closest('figure');
          if (figure) figure.style.display = 'none';
        }}
      />
    </figure>
  );
}
