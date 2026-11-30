export function initializeState({ dispatch, id, parentKey, visibleInputs }) {
  const updatedDataModel = {};
  visibleInputs.forEach(({ key, value }) => {
    updatedDataModel[key] = value;
  });

  dispatch({
    payload: {
      id,
      [parentKey]: updatedDataModel,
    },
    type: 'updateFieldValue',
  });
}

export function onComplexFieldChange({
  childKey,
  dispatch,
  id,
  parentKey,
  state,
  value,
}) {
  const stateObject = state.find(fieldValue => fieldValue.id === id)?.[
    parentKey
  ];
  if (!stateObject) return false;
  const updatedDataModel = {};
  const entries = Object.entries(stateObject);
  entries.forEach(([entryKey, entryValue]) => {
    updatedDataModel[entryKey] = entryKey === childKey ? value : entryValue;
  });

  dispatch({
    payload: {
      id,
      [parentKey]: updatedDataModel,
    },
    type: 'updateFieldValue',
  });
}

// Choice the wrapper adds to the dynamically populated stores dropdown.
export const STORE_NOT_LISTED = 'My store is not listed';

// The "Store Purchased From" select and its "Other" textarea, found by
// content rather than ID: the form and field IDs differ between the
// testing and staging WordPress backends (form 20 vs 4).
export function getStoreOtherFields(form) {
  const fields = form?.formFields?.nodes || [];
  const store = fields.find(
    f =>
      f.type === 'SELECT' &&
      f.choices?.some(choice => choice.text === STORE_NOT_LISTED),
  );
  if (!store) return null;
  const other = fields.find(
    f => f.type === 'TEXTAREA' && f.label?.trim().toLowerCase() === 'other',
  );
  return other
    ? { otherId: other.databaseId, storeId: store.databaseId }
    : null;
}

// The product registration form, recognised by its hidden "User ID"
// field (form 20 on testing, 4 on staging). Returns the field IDs the
// logged-in prefill writes to, or null for every other form.
export function getRegistrationFields(form) {
  const fields = form?.formFields?.nodes || [];
  const userIdField = fields.find(
    f => f.type === 'HIDDEN' && f.label?.trim().toLowerCase() === 'user id',
  );
  if (!userIdField) return null;
  const idOfType = type => fields.find(f => f.type === type)?.databaseId;
  return {
    email: idOfType('EMAIL'),
    name: idOfType('NAME'),
    phone: idOfType('PHONE'),
    userId: userIdField.databaseId,
  };
}

// Guests on /support/register-your-product choose "Continue without an
// account" (RegisterYourProduct) before the form's submit button shows.
export const REGISTER_AS_GUEST_EVENT = 'hsp:register-product-as-guest';

export function hasChosenRegisterAsGuest() {
  return typeof window !== 'undefined' && Boolean(window.__hspRegisterAsGuest);
}

export function chooseRegisterAsGuest() {
  window.__hspRegisterAsGuest = true;
  window.dispatchEvent(new Event(REGISTER_AS_GUEST_EVENT));
}
