import { fetchAPI } from '@lib/fetch-api';

// "Warranty Procedures" on the B2B / Dealer account Support tab. Edited in
// wp-admin on the Account B2B page (ACF group "B2B Account - Warranty
// Procedures", graphql field b2bWarrantyProcedures). Saving that page in WP
// revalidates the `page:account/b2b` tag.
const query = /* GraphQL */ `
  query getWarrantyProcedures($id: ID!) {
    page(id: $id, idType: URI) {
      b2bWarrantyProcedures {
        title
        description
        items {
          label
          file {
            node {
              mediaItemUrl
            }
          }
          link {
            url
            title
            target
          }
        }
      }
    }
  }
`;

// Returns the ACF group, or null when it can't be read (e.g. a WP backend
// that doesn't have the field group yet) so callers fall back to defaults.
export async function getWarrantyProcedures(uri = '/account/b2b') {
  try {
    const data = await fetchAPI(query, {
      tags: ['page:account/b2b'],
      variables: { id: uri },
    });
    return data?.page?.b2bWarrantyProcedures || null;
  } catch (err) {
    console.error('Failed to load warranty procedures:', err?.message);
    return null;
  }
}
