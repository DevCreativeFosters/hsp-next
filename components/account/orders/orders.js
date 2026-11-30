'use client';

import React, { useEffect, useState } from 'react';

import { clsx } from 'clsx';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useUserContext } from '@contexts/user';

import { fetchAPI } from '@lib/fetch-api';
import { formatPrice } from '@lib/helpers';

import Button from '@components/button/button';
import Loading from '@components/loading/loading';
import Tabs from '@components/tabs/tabs';

import MapPinIcon from '@assets/icons/mappin-small.svg';
import SettingIcon from '@assets/icons/setting-small-icon.svg';
import TruckIcon from '@assets/icons/truck-small.svg';

import styles from './orders.module.scss';

const GET_ORDERS = `
  query GetOrdersByUser($userId: Int!) {
    userOrders(userId: $userId) {
      success
      message
      orders {
        order_id
        status
        statusColor
        order_total
        order_date
        payment
        total_items
        total_quantity
        order_type
        selected_store
        store_name
        purchase_order_number
        approve_for_return

        items {
          name
          category
          product_name
          sku
          variant
          quantity
          unit_price
          price
          installation
          freight
          total
          image
        }
      }
    }
  }
`;

const OUT_ORDERS = `
  mutation fetchOutstandingOrders($userId: Int!) {
    fetchOutstandingOrders(input: { userId: $userId }) {
      success
      message
      orders {
        order_id
        order_date
        status
        statusColor
        installation
        freight
        gst
        order_total
        payment
        total_items
        total_quantity
        order_type
        selected_store
        store_name
        purchase_order_number
        selected_store_user_id
        selected_store_user_name
        items {
          name
          category
          product_name
          sku
          variant
          quantity
          price
          total
          image
        }
      }
    }
  }
`;

const UPDATE_ORDER_STATUS = `
  mutation UpdateOrderStatus($orderId: Int!, $status: String!) {
    updateOrderStatus(
      input: {
        orderId: $orderId
        status: $status
      }
    ) {
      success
      message
      orderId
      status
    }
  }
`;

const renderButton = (status, statusColor) => {
  return (
    <div>
      <button
        className={styles.customStatusButton}
        style={{
          backgroundColor: statusColor,
        }}
      >
        {status.replace('-', ' ')}
      </button>
    </div>
  );
};

function Order({ item, received = false, returnRequest = false }) {
  const { user } = useUserContext();
  const role = user?.role;

  const router = useRouter();

  const [showProducts, setShowProducts] = useState(false);

  const orderTypes = {
    'click-collect': 'Click & Collect',
    'deliver-door': 'Deliver to Door',
    'deliver-to-store': 'Deliver to Store',
    'drop-shipping-to-customer': 'Drop Shipping to Customer',
    'local-installation': 'Local Installation',
    'pickup-from-hsp': `Pickup From ${item?.store_name}`,
  };

  async function handleUpdateStatus(status) {
    try {
      const res = await fetchAPI(UPDATE_ORDER_STATUS, {
        variables: { orderId: item.order_id, status },
      });

      if (res?.updateOrderStatus?.success) {
        router.push('/account/retail#orderdashboard');
      }
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  }

  return (
    <div className={clsx(styles.orderBox)}>
      <div className={styles.orderWrap}>
        <div className={styles.heading}>
          <div className={styles.left}>
            <h5>Order #{item.order_id}</h5>
            <h6>
              {item.total_items} Products | {item.order_date}
            </h6>
          </div>
          <div className={styles.right}>
            {(() => {
              if (returnRequest) {
                if (
                  item.status === 'refunded' ||
                  item.status === 'refund-initiated' ||
                  item.status === 'return-in-progress'
                ) {
                  return (
                    <Button size="large" variant="secondary">
                      {item.status.replace('-', ' ')}
                    </Button>
                  );
                }

                return (
                  <Button
                    onClick={() => handleUpdateStatus('wc-refund-initiated')}
                    size="large"
                    variant="secondary"
                  >
                    Initiate Return
                  </Button>
                );
              }

              if (item.status === 'completed') {
                return (
                  <div>
                    <button className={styles.confirmButton}>Completed</button>
                  </div>
                );
              }

              const orderTypeConfig = {
                'click-collect': {
                  Icon: MapPinIcon,
                  label: 'Click & Collect Order',
                },
                'deliver-door': {
                  Icon: TruckIcon,
                  label: 'Store Placed Order',
                },
                'local-installation': {
                  Icon: SettingIcon,
                  label: 'Local Install Order',
                },
              };

              const orderType = orderTypeConfig[item.order_type];

              return (
                <>
                  {role === 'b2b' && orderType && (
                    <div>
                      <div className={styles.lblIcon}>
                        <label>{orderType.label}</label>
                        <orderType.Icon />
                      </div>
                    </div>
                  )}
                  {renderButton(item.status, item.statusColor)}
                </>
              );

              // switch (role) {
              // case 'retail':
              //   switch (item.order_type) {
              //     case 'click-collect':
              //       return (
              //         <div>
              //           <button className={styles.greyButton}>
              //             Awaiting Collection
              //           </button>
              //         </div>
              //       );
              //     case 'deliver-door':
              //       return (
              //         <div>
              //           <button className={styles.greyButton}>
              //             In Transit
              //           </button>
              //         </div>
              //       );
              //     case 'local-installation':
              //       return (
              //         <div>
              //           <button className={styles.greyButton}>
              //             Fitting Pending
              //           </button>
              //         </div>
              //       );
              //   }
              //   break;
              // case 'b2b':
              //   switch (item.order_type) {
              //     case 'deliver-to-store':
              //       return (
              //         <Button size="large" variant="secondary">
              //           <InfoIcon />
              //           Requires Changes
              //         </Button>
              //       );
              //     case 'pickup-from-hsp':
              //       return (
              //         <Button size="large" variant="secondary">
              //           <InfoIcon />
              //           Requires Changes
              //         </Button>
              //       );
              //     case 'drop-ship-to-customer':
              //       return (
              //         <Button size="large" variant="secondary">
              //           <InfoIcon />
              //           Requires Changes
              //         </Button>
              //       );
              //   }
              //   break;
              // }
            })()}
            {/* <div>
                <button className={styles.statusButton}>
                    Awaiting Collection
                </button>
              </div> */}

            {/* <div>
                <button className={styles.statusButton}>
                    Mark Fitting as Competed
                    <CheckLargeIcon />
                </button>
              </div> */}

            {/* <div>
                <div className={styles.greenCheck}>
                    <CheckLargeIcon />
                </div>
              </div> */}

            {/* <div>
                <div className={styles.redCross}>
                    <ErrorIcon />
                </div>
              </div> */}

            {/* <div>
                <button className={styles.confirmButton}>
                    Awaiting Collection 
                    <CheckIcon />
                </button>
              </div> */}

            {/* <div>
                <div className={styles.wonORloss}>
                  <button className={styles.wonBtn}>
                    Won <CheckLargeIcon />
                  </button>
                  <button className={styles.lostBtn}>
                    Lost <ErrorIcon />
                  </button>
                </div>
              </div>   */}
          </div>
        </div>
        <div className={styles.orderBody}>
          <div className={styles.productInfo}>
            <div className={styles.orderRow}>
              <div className={styles.title}>Order Total:</div>
              <div className={styles.desc}>
                {/* <del>RRP {formatPrice(item.order_total)}</del> */}
                {role === 'retail' ? (
                  formatPrice(item.order_total)
                ) : (
                  <strong>RRP {formatPrice(item.order_total)}</strong>
                )}
              </div>
            </div>
            <div className={styles.orderRow}>
              <div className={styles.title}>Fulfillment Method:</div>
              <div className={styles.desc}>
                {received
                  ? item.order_type === 'local-installation'
                    ? 'On-Site Fitting'
                    : `Pickup From ${item?.store_name}`
                  : orderTypes[item.order_type]}
              </div>
            </div>
            {item.selected_store && (
              <div className={styles.orderRow}>
                <div className={styles.title}>Collection Address:</div>
                <div className={styles.desc}>{item.selected_store}</div>
              </div>
            )}
            {/* "Vehicle Available From" — dealer-specific date
                per Figma 764:23638. Rendered only when WP has
                a value on the order payload; on B2B / retail
                orders that field is empty and the row hides. */}
            {(item.vehicle_available_from || item.pickup_date) && (
              <div className={styles.orderRow}>
                <div className={styles.title}>Vehicle Available From:</div>
                <div className={styles.desc}>
                  {item.vehicle_available_from || item.pickup_date}
                </div>
              </div>
            )}
          </div>
          <div className={styles.orderBottom}>
            {/* No "Download Invoice": WordPress-generated invoices must
                not be shown to customers, dealers or B2B accounts. */}
            <button
              className={styles.outlineButton}
              onClick={() => setShowProducts(!showProducts)}
            >
              See Products
            </button>
          </div>
          {showProducts && (
            <div className={styles.recentLists}>
              {item.items.map((item, index) => {
                // Listed as "Electric Roller Cover for / Next Gen Ranger/
                // Raptor for No Sports Bars" + SKU. WP sends category /
                // product_name / sku / variant; older backends only send the
                // "Product - variant" line title.
                const [titleName, titleVariant] = (item.name || '').split(
                  ' - ',
                );
                const productName = item.product_name || titleName;
                const variant = item.product_name ? item.variant : titleVariant;

                return (
                  <div className={styles.productBox} key={index}>
                    <figure>
                      <Image
                        alt={productName || 'product'}
                        height={93}
                        src={item.image}
                        width={100}
                      />
                    </figure>
                    <div className={styles.info}>
                      <div className={styles.desc}>
                        <div className={styles.left}>
                          <h6>
                            {item.category && (
                              <>
                                {item.category} for
                                <br />
                              </>
                            )}
                            {productName}
                            {variant && ` for ${variant}`}
                          </h6>
                          {item.sku && <p>SKU: {item.sku}</p>}
                        </div>
                        <div className={styles.right}>
                          <div className={styles.sNo}>
                            <p>
                              <strong>{formatPrice(item.price)}</strong>
                            </p>
                            {item.installation > 0 && (
                              <h5>+ {item.installation} Fitting</h5>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const CheckNoOrders = ({
  children,
  orders,
  received = false,
  returnRequest = false,
}) => {
  return orders.length == 0 ? (
    <div className={styles.noOrders}>{children}</div>
  ) : (
    orders.map(item => (
      <Order
        item={item}
        key={item.order_id}
        received={received}
        returnRequest={returnRequest}
      />
    ))
  );
};

function Orders() {
  const { user } = useUserContext();
  const role = user?.role;

  const [loading, setLoading] = useState(true);
  const [allorders, setAllOrders] = useState([]);

  const [outOrders, setOutOrders] = useState([]);

  useEffect(() => {
    async function getAllOrders() {
      const userId = parseInt(localStorage.getItem('userId'));
      if (!userId) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetchAPI(GET_ORDERS, { variables: { userId } });

        const data = res?.userOrders;

        if (data?.success) {
          setAllOrders(data.orders);
        }
      } catch (e) {
        console.error('Error getting orders:', e);
      } finally {
        setLoading(false);
      }
    }

    getAllOrders();
  }, []);

  useEffect(() => {
    async function getOutAllOrders() {
      const userId = parseInt(localStorage.getItem('userId'));
      if (!userId) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetchAPI(OUT_ORDERS, { variables: { userId } });

        const data = res?.fetchOutstandingOrders;

        if (data?.success) {
          setOutOrders(data.orders);
        }
      } catch (e) {
        console.error('Error getting orders:', e);
      } finally {
        setLoading(false);
      }
    }

    getOutAllOrders();
  }, []);

  const currentOrders = allorders.filter(o => o.status !== 'completed');
  const completedOrders = allorders.filter(o => o.status === 'completed');
  const returnedOrders = allorders.filter(
    o =>
      o.status === 'refunded' ||
      o.status === 'refund-initiated' ||
      o.status === 'return-in-progress',
  );

  const retailTabs = [
    {
      content: (
        <CheckNoOrders orders={currentOrders}>
          <h3>Looks like you haven&apos;t placed an order yet</h3>
          <p>
            Get your next ute upgrade here:{' '}
            <Link href="/shop-by-ute-make">browse products</Link>
          </p>
        </CheckNoOrders>
      ),
      slug: 'current',
      title: 'Current',
    },
    {
      content: (
        <CheckNoOrders orders={completedOrders}>
          <h3>Looks like you haven&apos;t placed an order yet</h3>
          <p>
            Get your next ute upgrade here:{' '}
            <Link href="/shop-by-ute-make">browse products</Link>
          </p>
        </CheckNoOrders>
      ),
      slug: 'completed',
      title: 'Completed',
    },
    {
      content: (
        <CheckNoOrders orders={allorders}>
          <h3>Looks like you haven&apos;t placed an order yet</h3>
          <p>
            Get your next ute upgrade here:{' '}
            <Link href="/shop-by-ute-make">browse products</Link>
          </p>
        </CheckNoOrders>
      ),
      slug: 'allorders',
      title: 'All Orders',
    },
    {
      content: (
        <CheckNoOrders
          orders={[
            ...completedOrders.filter(o => o.approve_for_return),
            ...returnedOrders,
          ]}
          returnRequest={true}
        >
          <h3>Looks like you haven&apos;t placed an order yet</h3>
          <p>
            <Link href="/shop-by-ute-make">browse products</Link>
          </p>
        </CheckNoOrders>
      ),
      slug: 'returns',
      title: 'Returns',
    },
  ];

  // Red-bubble notification counts on the inner Orders tabs — per
  // Figma B2B account view (node 714:21090). Outstanding tabs
  // count only orders that still need action (status !==
  // 'completed'). The Completed tab is intentionally silent — no
  // badge — because that state is a passive archive, not a to-do.
  const receivedCount = outOrders.filter(o => o.status !== 'completed').length;
  const placedCount = currentOrders.length;

  // Publish the latest outstanding-tab counts to localStorage so
  // the sidebar Orders tab (which lives above this component in
  // the page tree and can't share React state easily) can render
  // its own unseen-count bubble. Written every render — cheap
  // string writes, no debounce needed.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(
        'hsp_orders_tab_counts',
        JSON.stringify({
          outstandingordersplaced: placedCount,
          outstandingordersreceived: receivedCount,
        }),
      );
      // Nudge same-tab listeners — the standard `storage` event
      // only fires cross-tab, so the sidebar badge component
      // subscribes to this custom event too.
      window.dispatchEvent(new Event('hsp_orders_tab_counts'));
    } catch {
      /* localStorage disabled / quota-exceeded — silently skip */
    }
  }, [placedCount, receivedCount]);

  // Track the last count the user "acknowledged" for each tab (by
  // viewing it). Persisted in localStorage so the badge stays
  // hidden across page reloads until MORE outstanding orders come
  // in — same UX pattern as an unread-count in an inbox.
  //
  //   badgeVisible ⇔ currentCount > lastSeenCount
  //
  // Seed lastSeen from localStorage on mount; on hashchange, if
  // the new hash matches a tab, mark that tab's current count as
  // seen and write it back.
  const [tabSeenCounts, setTabSeenCounts] = useState(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem('hsp_orders_tab_seen');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const tabCounts = {
      outstandingordersplaced: placedCount,
      outstandingordersreceived: receivedCount,
    };
    const acknowledge = () => {
      let hash = window.location.hash.replace('#', '');
      // If the hash isn't set (fresh page load) or points at the
      // outer account tab (e.g. #orderdashboard), the inner Tabs
      // component defaults to the FIRST b2bTab —
      // 'outstandingordersreceived'. Without this fallback the
      // default tab's badge would never clear until the user
      // clicked another tab and came back, because hashchange
      // never fires on initial mount.
      if (!(hash in tabCounts)) hash = 'outstandingordersreceived';
      setTabSeenCounts(prev => {
        if (prev[hash] === tabCounts[hash]) return prev;
        const next = { ...prev, [hash]: tabCounts[hash] };
        try {
          localStorage.setItem('hsp_orders_tab_seen', JSON.stringify(next));
        } catch {
          /* localStorage disabled / quota-exceeded — silently skip */
        }
        return next;
      });
    };
    acknowledge();
    window.addEventListener('hashchange', acknowledge);
    return () => window.removeEventListener('hashchange', acknowledge);
  }, [placedCount, receivedCount]);

  const tabTitle = (label, count, slug) => {
    const seen = tabSeenCounts[slug] ?? 0;
    const showBadge = count > 0 && count > seen;
    return (
      <>
        {label}
        {showBadge && <span className={styles.tabBadge}>{count}</span>}
      </>
    );
  };

  // Dealer-specific tab set — three pills (Outstanding | All
  // Orders | Completed) instead of the B2B Received/Placed/
  // Completed split. Dealers don't receive customer orders
  // (that's a store thing), so "Outstanding" just means their own
  // not-yet-completed orders. The third tab was "Invoices" in
  // Figma 764:23638; renamed to "Completed" because WordPress-
  // generated invoices are no longer shown anywhere on the site.
  const dealerTabs = [
    {
      content: (
        <CheckNoOrders orders={currentOrders}>
          <h3>Looks like didn&apos;t receive an order yet</h3>
        </CheckNoOrders>
      ),
      slug: 'outstanding',
      title: 'Outstanding',
    },
    {
      content: (
        <CheckNoOrders orders={allorders}>
          <h3>Looks like you haven&apos;t placed an order yet</h3>
        </CheckNoOrders>
      ),
      slug: 'allorders',
      title: 'All Orders',
    },
    {
      content: (
        <CheckNoOrders orders={completedOrders}>
          <h3>No completed orders yet</h3>
        </CheckNoOrders>
      ),
      slug: 'completed',
      title: 'Completed',
    },
  ];

  const b2bTabs = [
    {
      content: (
        <CheckNoOrders orders={outOrders} received={true}>
          <h3>
            Looks like you haven&apos;t recieved an order yet, stay tuned!
          </h3>
        </CheckNoOrders>
      ),
      slug: 'outstandingordersreceived',
      title: tabTitle(
        'Outstanding Orders Received',
        receivedCount,
        'outstandingordersreceived',
      ),
    },
    {
      content: (
        <CheckNoOrders orders={allorders}>
          <h3>Looks like you haven&apos;t placed an order yet</h3>
          <p>
            <Link href="/shop-by-ute-make">browse products</Link>
          </p>
        </CheckNoOrders>
      ),
      slug: 'outstandingordersplaced',
      title: tabTitle(
        'Outstanding Orders Placed',
        placedCount,
        'outstandingordersplaced',
      ),
    },
    {
      // Completed orders — WP moves an order from 'processing' to
      // 'completed' once fulfillment is done. completedOrders is
      // filtered at the top of this function (o.status ===
      // 'completed'). Empty-state copy matches the other B2B tabs.
      content: (
        <CheckNoOrders orders={completedOrders}>
          <h3>No completed orders yet</h3>
        </CheckNoOrders>
      ),
      slug: 'completed',
      title: 'Completed',
    },
  ];

  let content;

  if (loading) {
    content = <Loading color="white" size="large" />;
  } else {
    // Role-based tab set:
    //   retail  → Current / Completed / All Orders / Returns
    //   dealer  → Outstanding / All Orders / Completed
    //   b2b     → Outstanding Received / Placed / Completed
    const tabsForRole =
      role === 'retail' ? retailTabs : role === 'dealer' ? dealerTabs : b2bTabs;
    content = <Tabs tabs={tabsForRole} type="horizontal" />;
  }

  return <div className={styles.orders}>{content}</div>;
}
export default Orders;
