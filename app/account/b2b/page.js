import { Fragment } from 'react';

import { getPageData } from '@lib/api/get-page-data';
import { getWarrantyProcedures } from '@lib/api/get-warranty-procedures';
import { renderBlock } from '@lib/block';

import AccountDetails from '@components/account/account-details/account-details';
import Address from '@components/account/address/address';
import AccountHeader from '@components/account/header/header';
import Orders from '@components/account/orders/orders';
import OrdersSidebarBadge from '@components/account/orders/orders-sidebar-badge';
import Referrals from '@components/account/referrals/referrals';
import StoreResources from '@components/account/store-resources/store-resources';
import WarrantyProcedures from '@components/account/warranty-procedures/warranty-procedures';
import WishlistItems from '@components/account/wishlist-items/wishlist-items';
import Container from '@components/container/container';
import Layout from '@components/layout/layout';
import Tabs from '@components/tabs/tabs';

export default async function RetailPage() {
  // WP can fail or return null/undefined for this page when the editor hasn't
  // populated the Flexible Content block. Don't let that crash the route.
  let content = null;
  try {
    content = await getPageData('/account/b2b');
  } catch (err) {
    console.error('Failed to load /account/b2b page data:', err?.message);
  }

  const blocks = Array.isArray(content?.flexibleContent?.blocks)
    ? content.flexibleContent.blocks
    : [];
  const contentBlocks = blocks.length
    ? await Promise.all(blocks.map(renderBlock))
    : [];
  const warrantyProcedures = await getWarrantyProcedures('/account/b2b');

  return (
    <Layout title="B2B Account">
      <Container>
        <AccountHeader />
        <Tabs
          tabs={[
            {
              content: <AccountDetails />,
              slug: 'accountdetails',
              title: 'Account Details',
            },
            {
              content: <Address />,
              slug: 'address',
              title: 'Address',
            },
            {
              content: <Orders />,
              slug: 'orderdashboard',
              title: (
                <>
                  Orders
                  <OrdersSidebarBadge />
                </>
              ),
            },
            {
              content: <Referrals />,
              slug: 'referrals',
              title: 'Referrals',
            },
            {
              content: <WishlistItems />,
              slug: 'wishlist',
              title: 'Wishlist',
            },
            {
              content: <StoreResources />,
              slug: 'resources',
              title: 'Resources',
            },
            {
              content: (
                <Fragment>
                  {contentBlocks?.[0] ?? null}
                  <WarrantyProcedures data={warrantyProcedures} />
                </Fragment>
              ),
              slug: 'support',
              title: 'Support',
            },
          ]}
          type="vertical"
        />
      </Container>
    </Layout>
  );
}
