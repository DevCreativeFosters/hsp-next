import Gallery from '@components/gallery/gallery';

export default function GalleryBlock(block) {
  return (
    <Gallery
      description={block.description}
      images={block.images?.nodes || []}
      title={block.title}
    />
  );
}
