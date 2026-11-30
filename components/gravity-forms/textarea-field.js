import { useMemo } from 'react';

import useGravityForm from '@hooks/useGravityForm';

import Textarea from '@components/form/textarea';
import {
  STORE_NOT_LISTED,
  getStoreOtherFields,
} from '@components/gravity-forms/_helpers';

const DEFAULT_VALUE = '';

export default function TextAreaField({ field, fieldErrors, form }) {
  const { databaseId: id, isRequired, label, placeholder } = field;
  const { dispatch, state } = useGravityForm();
  const formId = form.databaseId;
  const fieldValue = state.find(fieldValue => fieldValue.id === id);
  const value = fieldValue?.value || DEFAULT_VALUE;
  const fieldError = useMemo(() => {
    return fieldErrors.find(fieldError => fieldError.id === id);
  }, [fieldErrors, id]);

  // "Other" under the store dropdown only shows once "My store is not
  // listed" is picked. Read live from the dropdown's value, so it also
  // stays hidden after the form is reset.
  const storeOther = getStoreOtherFields(form);
  if (storeOther?.otherId === id) {
    const storeValue = state.find(f => f.id === storeOther.storeId)?.value;
    if (storeValue !== STORE_NOT_LISTED) return null;
  }

  if (fieldValue?.hide) return null;

  return (
    <Textarea
      errorMessage={fieldError?.message}
      id={`gform_${formId}_${id}`}
      label={label}
      name={`gform_${formId}_${id}`}
      onChange={event => {
        dispatch({
          payload: {
            id: id,
            value: event.target.value,
          },
          type: 'updateFieldValue',
        });
      }}
      placeholder={placeholder}
      required={Boolean(isRequired)}
      value={value}
    />
  );
}
