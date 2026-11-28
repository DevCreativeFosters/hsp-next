import { Suspense } from 'react';

import { StoreLocatorProvider } from '@contexts/store-locator';

import { getMenu } from '@lib/api/get-menu';
import { getPageData } from '@lib/api/get-page-data';
import { getSeoByUri } from '@lib/api/get-seo-by-uri';
import { getStores } from '@lib/api/get-stores';
import getProductsMenuCategorySlugs from '@lib/get-products-menu-category-slugs';
import { removeLeadingSlash } from '@lib/helpers';
import { prepareSchemas } from '@lib/prepare-schemas';
import routes from '@lib/routes';
import { metadata } from '@lib/seo';

import Layout from '@components/layout/layout';
import StoreLocatorResultsAndMap from '@components/store-locator-results-and-map/store-locator-results-and-map';

import './page.scss';

// Render on-demand instead of at build time. /store-locator depends on
// WP-provided store data that can include null fields per environment;
// prerendering it makes the whole Vercel build fail when any store has
// bad data. On-demand SSR keeps the page working and isolates the error
// to a request rather than the entire deployment.
export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const tags = [`page:${removeLeadingSlash(routes.storeLocator)}`, 'store'];
  const data = await getSeoByUri(routes.storeLocator, tags);

  return {
    ...metadata,
    ...data,
  };
}

export const viewport = {
  height: 'device-height',
  initialScale: 1,
  interactiveWidget: 'resizes-visual',
  width: 'device-width',
};

export default async function StoreLocatorPage() {
  const allStores = await getStores();
  const content = await getPageData('store-locator');

  // The "Filter by In-Store Display" list only offers the products shown
  // in the header Products menu, in the same order. A failed menu fetch
  // falls back to every category stores carry rather than breaking the page.
  let filterCategorySlugs = [];
  try {
    filterCategorySlugs = getProductsMenuCategorySlugs(
      await getMenu('main-menu'),
    );
  } catch (error) {
    console.error('Store locator: could not load the Products menu', error);
  }

  return (
    <Layout
      preventHeaderCollapse
      reserveSpaceForVehicleSelection
      stickyFooter
      withMap
    >
      {prepareSchemas(content?.schemaProSchemas)}
      <Suspense fallback={null}>
        <StoreLocatorProvider>
          <StoreLocatorResultsAndMap
            allLocations={allStores}
            filterCategorySlugs={filterCategorySlugs}
            hideOnMobile={false}
            label="Locate your store"
            minHeightLarge
            showFilters
            showStoreLocatorSearch
          />
        </StoreLocatorProvider>
      </Suspense>
    </Layout>
  );
}
