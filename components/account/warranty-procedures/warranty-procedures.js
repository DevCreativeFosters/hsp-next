import LinkIcon from '@assets/icons/link-icon.svg';
import PdfIcon from '@assets/icons/pdf-icon.svg';

import styles from './warranty-procedures.module.scss';

const DEFAULT_TITLE = 'Warranty Procedures';
const DEFAULT_DESCRIPTION =
  'At HSP Vehicle Accessories, we take immense pride in our after-sales service, ensuring that our customers receive exceptional support long after their purchase. We’ve established clear and thorough warranty procedures, ensuring prompt resolution of any issues that may arise.';

// Only allow ordinary web, mail and phone links (and site-relative paths).
function isSafeHref(href) {
  return /^(https?:\/\/|mailto:|tel:|\/)/i.test(href || '');
}

// A row with a file shows the PDF icon and opens the file; otherwise a row
// with a link shows the link icon. Rows with neither are left out. Files and
// links always open in a new tab.
export function normalizeWarrantyItems(items) {
  return (items || [])
    .map(item => {
      const fileUrl = item?.file?.node?.mediaItemUrl;
      const link = item?.link;

      if (isSafeHref(fileUrl)) {
        return {
          href: fileUrl,
          label: item?.label || 'Download',
          target: '_blank',
          type: 'file',
        };
      }

      if (isSafeHref(link?.url)) {
        return {
          href: link.url,
          label: item?.label || link.title || link.url,
          target: '_blank',
          type: 'link',
        };
      }

      return null;
    })
    .filter(Boolean);
}

export default function WarrantyProcedures({ data }) {
  const title = data?.title?.trim() || DEFAULT_TITLE;
  const description = data?.description?.trim() || DEFAULT_DESCRIPTION;
  const items = normalizeWarrantyItems(data?.items);

  return (
    <div className={styles.block}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
      {items.length > 0 && (
        <ul className={styles.list}>
          {items.map((item, index) => (
            <li key={`${item.href}-${index}`}>
              {item.type === 'file' ? <PdfIcon /> : <LinkIcon />}
              <a
                href={item.href}
                rel={
                  item.target === '_blank' ? 'noopener noreferrer' : undefined
                }
                target={item.target}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
