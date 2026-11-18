'use client';

import Image from 'next/image';

import Carousel from '@components/carousel/carousel';
import Container from '@components/container/container';

import styles from './gallery.module.scss';

// Renders the "Gallery" flexible content layout:
// a Title + WYSIWYG Description + an image slider.
export default function Gallery({ description, images = [], title }) {
  if (!title && !description && images.length === 0) return null;

  const slides = images
    .filter(img => img?.sourceUrl)
    .map((img, index) => (
      <div className={styles.slide} key={index}>
        <Image
          alt={img.altText || ''}
          fill
          sizes="(width >= 1024px) 264px, (width >= 768px) 40vw, (width >= 480px) 45vw, 85vw"
          src={img.sourceUrl}
        />
      </div>
    ));

  return (
    <section className={styles.block}>
      <Container>
        {(title || description) && (
          <div className={styles.header}>
            {title && <h2 className={styles.title}>{title}</h2>}
            {description && (
              <div
                className={styles.description}
                dangerouslySetInnerHTML={{ __html: description }}
              />
            )}
          </div>
        )}
        {slides.length > 0 && (
          <Carousel
            className={styles.slider}
            settings={{
              breakpoints: {
                1024: { slidesPerView: 4, spaceBetween: 24 },
                480: { slidesPerView: 2.2, spaceBetween: 16 },
                768: { slidesPerView: 2.5, spaceBetween: 20 },
              },
              slidesPerView: 1.2,
              spaceBetween: 16,
            }}
            showNavigation={slides.length > 4}
            slides={slides}
          />
        )}
      </Container>
    </section>
  );
}
