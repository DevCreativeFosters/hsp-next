'use client';

import React, { useEffect, useState } from 'react';

import Link from 'next/link';

import { useUserContext } from '@contexts/user';

import { getDealerStoreAddress } from '@lib/api/get-dealer-store-address';
import { getStoreById } from '@lib/api/get-store-by-id';
import { getStoreByUserId } from '@lib/api/get-store-by-user-id';
import { AU_STATES, toStateCode, toStateName } from '@lib/au-states';
import { fetchAPI } from '@lib/fetch-api';

import Button from '@components/button/button';
import Loading from '@components/loading/loading';
import Tabs from '@components/tabs/tabs';

import styles from './address.module.scss';

const GET_USER_ADDRESS = `
  query GetUserAddress($userId: Int!) {
    userAddress(userId: $userId) {
      success
      message
      
      billing {
        first_name
        last_name
        address_name
        email
        phone
        address_1
        address_2
        city
        state
        postcode
        country
      }

      shipping {
        first_name
        last_name
        address_name
        phone
        address_1
        address_2
        city
        state
        postcode
        country
      }
    }
  }
`;

const UPDATE_USER_ADDRESS = `
  mutation UpdateUserAddress($input: UpdateUserAddressInput!) {
    updateUserAddress(input: $input) {
      success
      message
    }
  }
`;

// userAddress (retail) returns WooCommerce keys; the mutation takes
// `<prefix>_address` for address_1. Map one side into mutation input,
// leaving out empty values so nothing gets blanked by accident. State is
// sent as the WooCommerce code ("VIC"); older saves hold the name
// ("Victoria"), which wp-admin's state dropdown can't match.
function toMutationFields(prefix, addr) {
  const fields = {
    address: addr?.address_1,
    address_2: addr?.address_2,
    city: addr?.city,
    country: addr?.country,
    email: prefix === 'billing' ? addr?.email : undefined,
    first_name: addr?.first_name,
    last_name: addr?.last_name,
    phone: addr?.phone,
    postcode: addr?.postcode,
    state: addr?.state ? toStateCode(addr.state) : addr?.state,
  };
  return Object.fromEntries(
    Object.entries(fields)
      .filter(([, v]) => v !== undefined && v !== null)
      .map(([k, v]) => [`${prefix}_${k}`, v]),
  );
}

function AddressForm({ data, onSave }) {
  const { user } = useUserContext();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const startEditing = () => {
    setDraft({
      address_1: data?.address_1 || '',
      address_2: data?.address_2 || '',
      city: data?.city || '',
      country: data?.country || 'AU',
      postcode: data?.postcode || '',
      state: toStateCode(data?.state),
    });
    setError('');
    setIsEditing(true);
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setDraft(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const result = await onSave(draft);
    setSaving(false);
    if (result?.success) {
      setIsEditing(false);
    } else {
      setError(result?.message || 'Could not save the address. Try again.');
    }
  };

  if (isEditing) {
    const canSave =
      draft.address_1 && draft.city && draft.state && draft.postcode;
    return (
      <form className={styles.editForm} onSubmit={handleSubmit}>
        <div className={styles.info}>
          <div className={styles.halfColInfo}>
            <div className={styles.colInfo}>
              <label className={styles.dRow}>
                <span className={styles.dTitle}>Street Address</span>
                <span className={styles.dDesc}>
                  <input
                    autoComplete="address-line1"
                    autoFocus
                    name="address_1"
                    onChange={handleChange}
                    required
                    type="text"
                    value={draft.address_1}
                  />
                </span>
              </label>
            </div>
            <div className={styles.colInfo}>
              <label className={styles.dRow}>
                <span className={styles.dTitle}>Apt/Unit</span>
                <span className={styles.dDesc}>
                  <input
                    autoComplete="address-line2"
                    name="address_2"
                    onChange={handleChange}
                    type="text"
                    value={draft.address_2}
                  />
                </span>
              </label>
            </div>
            <div className={styles.colInfo}>
              <label className={styles.dRow}>
                <span className={styles.dTitle}>City</span>
                <span className={styles.dDesc}>
                  <input
                    autoComplete="address-level2"
                    name="city"
                    onChange={handleChange}
                    required
                    type="text"
                    value={draft.city}
                  />
                </span>
              </label>
            </div>
            <div className={styles.colInfo}>
              <label className={styles.dRow}>
                <span className={styles.dTitle}>State</span>
                <span className={styles.dDesc}>
                  <select
                    name="state"
                    onChange={handleChange}
                    required
                    value={draft.state}
                  >
                    <option value="">Select state</option>
                    {AU_STATES.map(s => (
                      <option key={s.isoCode} value={s.isoCode}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </span>
              </label>
            </div>
            <div className={styles.colInfo}>
              <label className={styles.dRow}>
                <span className={styles.dTitle}>Country</span>
                <span className={styles.dDesc}>
                  <select
                    name="country"
                    onChange={handleChange}
                    value={draft.country}
                  >
                    <option value="AU">Australia</option>
                  </select>
                </span>
              </label>
            </div>
            <div className={styles.colInfo}>
              <label className={styles.dRow}>
                <span className={styles.dTitle}>Post Code</span>
                <span className={styles.dDesc}>
                  <input
                    autoComplete="postal-code"
                    inputMode="numeric"
                    name="postcode"
                    onChange={handleChange}
                    required
                    type="text"
                    value={draft.postcode}
                  />
                </span>
              </label>
            </div>
          </div>
        </div>
        {error && <p className={styles.editError}>{error}</p>}
        <div className={styles.editActions}>
          <Button
            disabled={!canSave || saving}
            isBusy={saving}
            size="large"
            type="submit"
          >
            {saving ? 'Saving…' : 'Save Address'}
          </Button>
          <Button
            disabled={saving}
            onClick={() => setIsEditing(false)}
            size="large"
            variant="secondary"
          >
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  return (
    <>
      <div className={styles.info}>
        <div className={styles.dRow}>
          <div className={styles.dTitle}>Address Name</div>
          <div className={styles.dDesc}>
            <strong>{data?.address_name ?? data?.addressName}</strong>
          </div>
        </div>
        <div className={styles.halfColInfo}>
          <div className={styles.colInfo}>
            <div className={styles.dRow}>
              <div className={styles.dTitle}>Street Address</div>
              <div className={styles.dDesc}>
                <strong>{data?.address_1 ?? data?.streetAddress}</strong>
              </div>
            </div>
          </div>
          <div className={styles.colInfo}>
            <div className={styles.dRow}>
              <div className={styles.dTitle}>Apt/Unit</div>
              <div className={styles.dDesc}>
                <strong>
                  {data?.address_2 ?? data?.aptUnit ?? data?.aptunit}
                </strong>
              </div>
            </div>
          </div>
          <div className={styles.colInfo}>
            <div className={styles.dRow}>
              <div className={styles.dTitle}>City</div>
              <div className={styles.dDesc}>
                <strong>{data?.city ?? data?.cityTw}</strong>
              </div>
            </div>
          </div>
          <div className={styles.colInfo}>
            <div className={styles.dRow}>
              <div className={styles.dTitle}>State</div>
              <div className={styles.dDesc}>
                <strong>
                  {toStateName(data?.state) || (data?.stateMy ?? data?.stateNz)}
                </strong>
              </div>
            </div>
          </div>
          <div className={styles.colInfo}>
            <div className={styles.dRow}>
              <div className={styles.dTitle}>Country</div>
              <div className={styles.dDesc}>
                <strong>{data?.country}</strong>
              </div>
            </div>
          </div>
          <div className={styles.colInfo}>
            <div className={styles.dRow}>
              <div className={styles.dTitle}>Post Code</div>
              <div className={styles.dDesc}>
                <strong>{data?.postcode ?? data?.postalCode}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
      {user?.role === 'retail' && onSave && (
        <Button onClick={startEditing} size="large">
          Edit Saved Address
        </Button>
      )}
      {(user?.role === 'b2b' || user?.role === 'dealer') && (
        <div className={styles.bottomText}>
          <p>
            To Edit Any Business Information, Please{' '}
            <Link href="/contact-us">Contact Us</Link>
          </p>
        </div>
      )}
    </>
  );
}

function Address() {
  const { user } = useUserContext();

  const [billing, setBilling] = useState(null);
  const [shipping, setShipping] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = user?.id;

    if (!userId) {
      setLoading(false);
      return;
    }

    async function loadAddress() {
      try {
        const res = await fetchAPI(GET_USER_ADDRESS, { variables: { userId } });

        const info = res?.userAddress;

        if (info?.success) {
          setBilling(info.billing);
          setShipping(info.shipping);
        }
      } catch (e) {
        console.error('Address fetch error:', e);
      } finally {
        setLoading(false);
      }
    }

    // For B2B + dealer accounts: resolve the user → their assigned store
    // via getStoreByUserId, then hit Lokesh's storeById($storeId: ID!)
    // resolver for the clean delivery/billing address pair the portal
    // wants to render. We can't go straight to storeById because we
    // don't know the storeId from the auth token alone — the user →
    // store mapping lives in the WP store post's assignedB2bUser field,
    // so getStoreByUserId is the bridge.
    //
    // Verbose logging here on purpose: when the Address tab renders
    // empty in production, the user / Lokesh needs the network
    // breakdown to know whether the failure is
    //   (a) no store assigned to this WP user,
    //   (b) the store has no storeId custom field set, or
    //   (c) the storeById resolver isn't returning addresses.
    // Each step logs what it found.
    async function getStoreDetails() {
      try {
        console.log('[Address] resolving store for userId:', userId);
        const store = await getStoreByUserId(userId);
        console.log('[Address] getStoreByUserId →', store);

        // Prefer the storeId set on the assigned Store post in WP. When
        // the field is empty (most existing stores haven't been
        // backfilled yet) fall back to the canonical "hsp" storeId for
        // B2B accounts so Lokesh's storeById resolver can still return
        // the HSP head-office address pair. Dealer accounts have to
        // resolve from their own store post — there's no equivalent
        // shared fallback for them.
        const storeId = store?.storeId || (user?.role === 'b2b' ? 'hsp' : null);
        if (storeId) {
          console.log('[Address] calling storeById with storeId:', storeId);
          const storeData = await getStoreById(storeId);
          console.log('[Address] getStoreById →', storeData);
          if (storeData?.billingAddress || storeData?.deliveryAddress) {
            setBilling(storeData.billingAddress);
            setShipping(storeData.deliveryAddress);
            return;
          }
        } else {
          console.warn(
            '[Address] no storeId on assigned store + no role-level fallback — trying fragment addresses',
          );
        }

        // Fallback path 1: storeById didn't return usable addresses
        // (resolver isn't deployed yet, no storeId set, or its
        // addresses are empty). Try the dedicated billingAddress /
        // deliveryAddress ACF groups that the StoreFragment pulled.
        //
        // Has to look for MEANINGFUL fields, not just "any non-null
        // value". WP defaults the `country` field on these groups to
        // `["AU"]` on every store post even when the admin hasn't
        // touched the rest. A naive `.some(v => v != null)` check
        // therefore treats every store as "populated" and renders an
        // address card with nothing but Country = AU — exactly the
        // empty-looking card the b2b portal was showing. Require at
        // least one of the user-meaningful identifier fields
        // (addressName / streetAddress / city / postalCode) to actually
        // be set before using this path.
        const isPopulatedAddress = addr =>
          Boolean(
            addr?.addressName ||
              addr?.streetAddress ||
              addr?.city ||
              addr?.postalCode,
          );
        if (
          isPopulatedAddress(store?.billingAddress) ||
          isPopulatedAddress(store?.deliveryAddress)
        ) {
          setBilling(store.billingAddress);
          setShipping(store.deliveryAddress);
          return;
        }

        // Fallback path 2: the dealer's billingAddress / deliveryAddress
        // ACF groups haven't been filled in on the WP Store post yet,
        // but the generic `addressFields` (the same data Account
        // Details shows under "Business Address") usually IS populated.
        // Reuse it for both tabs so the dealer sees their store
        // address rather than an empty card. Once WP admin fills in
        // the dedicated billing/delivery groups, those take over.
        //
        // WP's ACF returns multi-select fields (country, state) as
        // arrays — e.g. `["Australia"]`, `["Victoria (AU)"]`. React
        // renders single-element arrays of strings OK, but flatten to
        // strings here so the value is consistent for downstream
        // logic and for direct display.
        const firstOf = v => (Array.isArray(v) ? v[0] : v);
        if (store?.location) {
          const generic = {
            addressName: store.name || store.title || null,
            aptunit: null,
            city: firstOf(store.location.city),
            country: firstOf(store.location.country),
            postalCode: store.location.postalCode,
            state: firstOf(store.location.stateAbbr),
            streetAddress: firstOf(store.location.street),
          };
          console.warn(
            '[Address] billingAddress/deliveryAddress empty in WP — showing generic addressFields as fallback',
            generic,
          );
          setBilling(generic);
          setShipping(generic);
          return;
        }

        console.warn(
          '[Address] no addresses found anywhere — this user likely has no store assigned in WP (assignedB2bUser field on the Store post)',
        );
      } catch (e) {
        console.error('[Address] fetch error:', e);
      } finally {
        setLoading(false);
      }
    }

    // Dealer-specific path. Lokesh's dealerStoreAddress resolver
    // returns the dealer's store address pair in the exact shape
    // AddressForm reads (addressName / streetAddress / aptUnit /
    // city / state / country / postalCode / phoneNo) — no mapping
    // needed. The b2b path still uses the legacy storeByUserId →
    // storeById chain because that resolver is B2B-specific.
    async function loadDealerStoreAddress() {
      try {
        const data = await getDealerStoreAddress(userId, {
          authToken: user?.token,
        });
        if (data?.deliveryAddress || data?.billingAddress) {
          setShipping(data.deliveryAddress);
          setBilling(data.billingAddress);
        } else {
          console.warn(
            '[Address] dealerStoreAddress returned no addresses for this dealer',
          );
        }
      } catch (e) {
        console.error('[Address] dealerStoreAddress fetch error:', e);
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === 'dealer') {
      loadDealerStoreAddress();
    } else if (user?.role === 'b2b') {
      getStoreDetails();
    } else if (user?.role === 'retail') {
      loadAddress();
    } else {
      setLoading(false);
    }
  }, [user?.id, user?.role, user?.token]);

  // Retail only (B2B/dealer addresses are managed by HSP). Sends both
  // sides with the edited one swapped in, so the save is safe whether the
  // resolver merges the input or overwrites every field it is given.
  const saveRetailAddress = type => async draft => {
    const edited = {
      ...(type === 'billing' ? billing : shipping),
      ...draft,
    };
    const nextBilling = type === 'billing' ? edited : billing;
    const nextShipping = type === 'shipping' ? edited : shipping;
    try {
      const res = await fetchAPI(UPDATE_USER_ADDRESS, {
        authToken: user?.token,
        variables: {
          input: {
            userId: Number(user.id),
            ...toMutationFields('billing', nextBilling),
            ...toMutationFields('shipping', nextShipping),
          },
        },
      });
      const result = res?.updateUserAddress;
      if (result?.success) {
        setBilling(nextBilling);
        setShipping(nextShipping);
        // Checkout paints from this cache first; drop it so the next
        // visit picks up the new address.
        try {
          localStorage.removeItem(`hsp_checkout_contact_${user.id}`);
        } catch {
          /* storage unavailable */
        }
      }
      return result;
    } catch (e) {
      console.error('[Address] updateUserAddress failed:', e);
      return { message: e?.message, success: false };
    }
  };
  const isRetail = user?.role === 'retail';

  if (loading) return <Loading color="white" size="large" />;
  return (
    <div className={styles.addressBlock}>
      <Tabs
        tabs={[
          {
            content: (
              <AddressForm
                data={shipping}
                onSave={isRetail ? saveRetailAddress('shipping') : null}
              />
            ),
            slug: 'deliveryaddress',
            title: 'Delivery Address',
          },
          {
            content: (
              <AddressForm
                data={billing}
                onSave={isRetail ? saveRetailAddress('billing') : null}
              />
            ),
            slug: 'billingaddress',
            title: 'Billing Address',
          },
        ]}
        type="horizontal"
      />
    </div>
  );
}

export default Address;
