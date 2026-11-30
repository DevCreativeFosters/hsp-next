'use client';

import { useEffect, useRef } from 'react';

import { useDownloadFileClick } from '@hooks/useDownloadFileClick';

import replacePdfLinks from '@lib/replace-pdf-links';

export default function DownloadLinkWrapper({
  blockName,
  children,
  context,
  tagId,
}) {
  const containerRef = useRef();
  useEffect(function replaceLinks() {
    replacePdfLinks(containerRef.current);
  }, []);

  const { Modal, onDownloadFileClick } = useDownloadFileClick(context);

  // The block's "Tag Id" from WP, so /page/#tag-id scrolls to it. Editors
  // may type it with a leading "#" or spaces; no Tag Id means no id.
  const anchorId =
    tagId?.trim().replace(/^#/, '').replace(/\s+/g, '-') || undefined;

  const excludedBlocks = ['ChooseYourVehicle'];

  if (excludedBlocks.includes(blockName)) {
    // These blocks stay unwrapped, so a zero-height marker above the block
    // is the anchor instead.
    return anchorId ? (
      <>
        <span
          id={anchorId}
          style={{ display: 'block', scrollMarginTop: '160px' }}
        />
        {children}
      </>
    ) : (
      children
    );
  }
  return (
    <div
      id={anchorId}
      onClick={onDownloadFileClick}
      ref={containerRef}
      style={{ scrollMarginTop: '160px' }}
    >
      {children}
      {Modal}
    </div>
  );
}
