import { useMemo } from 'react';

import useGravityForm from '@hooks/useGravityForm';

import Select from '@components/form/select';
import {
  STORE_NOT_LISTED,
  getStoreOtherFields,
} from '@components/gravity-forms/_helpers';
import InputWrapper from '@components/gravity-forms/input-wrapper';

export default function SelectField({ field, fieldErrors, form }) {
  const formId = form.databaseId;
  const { dispatch, state } = useGravityForm();
  const options = field.choices.map(({ text, value }) => ({
    label: text,
    // value, // use this to match by unique value
    value: text, // use this to match by label
  }));

  const stateValue = state.find(
    fieldValue => fieldValue.id === field.databaseId,
  )?.value;

  const valueCalculated = stateValue !== undefined ? stateValue : field.value;

  const fieldError = useMemo(() => {
    return fieldErrors.find(fieldError => fieldError.id === field.databaseId);
  }, [field.databaseId, fieldErrors]);

  // Half width when the field is set to half in the Gravity Forms editor
  // (same rule input-field uses), or for Country as before.
  const oneOfValue =
    field.layoutGridColumnSpan === 6 || field.label === 'Country' ? 2 : 1;

  return (
    <InputWrapper oneOf={oneOfValue}>
      <Select
        errorMessage={fieldError?.message}
        id={`gform_${formId}_${field.databaseId}`}
        label={field.label}
        name={`gform_${formId}_${field.databaseId}`}
        onChange={value => {
          const selectedOption = options.find(o => o.value === value)?.label;
          // Switching away from "My store is not listed" hides "Other"
          // (see textarea-field); clear it so stale text isn't submitted.
          const storeOther = getStoreOtherFields(form);
          if (
            storeOther?.storeId === field.databaseId &&
            selectedOption !== STORE_NOT_LISTED
          ) {
            dispatch({
              payload: { id: storeOther.otherId, value: '' },
              type: 'updateFieldValue',
            });
          }
          dispatch({
            payload: {
              id: field.databaseId,
              value: selectedOption, // use this to match by label
              // value: value, // use this to match by value
            },
            type: 'updateFieldValue',
          });
        }}
        options={options}
        placeholder={field.placeholder}
        required={Boolean(field.isRequired)}
        size="large"
        value={valueCalculated}
      />
    </InputWrapper>
  );
}
