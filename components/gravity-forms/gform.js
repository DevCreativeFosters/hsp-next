'use client';

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

import { ApolloClient, InMemoryCache, gql, useMutation } from '@apollo/client';
import createUploadLink from 'apollo-upload-client/createUploadLink.mjs';
import { useRouter } from 'next/navigation';

import { useUserContext } from '@contexts/user';

import useGravityForm from '@hooks/useGravityForm';

import { WORDPRESS_API_URL } from '@lib/config';
import { updateGtagUserData } from '@lib/gtag-user-data';

import Button from '@components/button/button';
import DisclaimerTC from '@components/disclaimer-tc/disclaimer-tc';
import Form from '@components/form/form';
import Loading from '@components/loading/loading';

import {
  REGISTER_AS_GUEST_EVENT,
  getRegistrationFields,
  hasChosenRegisterAsGuest,
} from './_helpers';
import Confirmation from './confirmation';
import GravityFormsField from './field';
import styles from './gform.module.scss';

const SUBMIT_MUTATION = gql`
  mutation ($input: SubmitGfFormInput!) {
    submitGfForm(input: $input) {
      confirmation {
        type
        message
        url
      }
      errors {
        id
        message
      }
    }
  }
`;

export default function GForm({
  attributes = {},
  form,
  hiddenInputs,
  innerRef,
  isDirty,
  onChange,
  onError,
  onReset,
  onSubmit,
  onSuccess,
  preventConfirmation,
  submitButton,
}) {
  const { getUserById, setUser, user } = useUserContext();
  const router = useRouter();

  // Product registration form (found by its fields, not its ID, which
  // differs between the testing and staging backends).
  const registration = useMemo(() => getRegistrationFields(form), [form]);

  // Registration: guests see the submit button only after choosing
  // "Continue without an account"; logged-in users see it straight away.
  const [registerAsGuest, setRegisterAsGuest] = useState(
    hasChosenRegisterAsGuest,
  );
  useEffect(() => {
    if (!registration) return undefined;
    const onChoose = () => setRegisterAsGuest(true);
    window.addEventListener(REGISTER_AS_GUEST_EVENT, onChoose);
    return () => window.removeEventListener(REGISTER_AS_GUEST_EVENT, onChoose);
  }, [registration]);
  const hideSubmitBtn = registration
    ? !user?.id && !registerAsGuest
    : submitButton === false;

  // Bumped by resetForm so the registration prefill runs again after
  // "Back to the form" (reset clears every field value).
  const [resetCount, setResetCount] = useState(0);

  useEffect(() => {
    if (!registration) return undefined;
    const setField = payload => dispatch({ payload, type: 'updateFieldValue' });

    // Ties the registration to the account (Registered Products tab).
    setField({
      id: registration.userId,
      value: user?.id ? String(user.id) : 'NA',
    });
    if (!user?.id) return undefined;

    let cancelled = false;
    (async () => {
      try {
        const userData = await getUserById(user.id);
        if (cancelled || !userData) return;
        setUser(prevUser => ({ ...prevUser, ...userData }));
        if (registration.name) {
          setField({
            id: registration.name,
            nameValues: {
              first: userData.firstName || '',
              last: userData.lastName || '',
            },
          });
        }
        if (registration.email) {
          setField({
            emailValues: { value: userData.email || '' },
            id: registration.email,
          });
        }
        if (registration.phone) {
          setField({ id: registration.phone, value: userData.phone || '' });
        }
      } catch (err) {
        console.error('Failed to fetch user:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registration, resetCount, user?.id]);

  const [isLoading, setLoading] = useState(false);
  const [isSubmitted, setSubmitted] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [fieldErrors, setFieldErrors] = useState([]);

  const formFields = form.formFields?.nodes || [];
  const { dispatch, state } = useGravityForm();
  const submitRef = useRef(null);

  const resetForm = useCallback(() => {
    dispatch({
      type: 'resetFieldValues',
    });
    onReset();
    setLoading(false);
    setSubmitted(false);
    setFieldErrors([]);
    setConfirmation(null);
    setResetCount(count => count + 1);
  }, [dispatch, onReset]);

  const client = useMemo(() => {
    return new ApolloClient({
      cache: new InMemoryCache(),
      link: createUploadLink({
        uri: WORDPRESS_API_URL,
      }),
    });
  }, []);

  const [formSubmitMutation] = useMutation(SUBMIT_MUTATION, {
    client,
  });

  const handleSubmit = async ev => {
    if (ev) ev.preventDefault();

    if (isLoading) {
      return;
    }

    setLoading(true);
    onSubmit();

    const cleanedState = state.map(({ hide, ...rest }) => rest);

    await formSubmitMutation({
      variables: {
        input: {
          fieldValues: cleanedState,
          id: form.databaseId,
        },
      },
    })
      .then(response => {
        const gfFormConfirmation = response.data.submitGfForm.confirmation;
        const errors = response.data.submitGfForm.errors;
        if (!errors?.length) {
          // Only the retail portal has a Product Registration tab.
          if (registration && user?.role === 'retail') {
            router.push('/account/retail#product-registration');
          }

          // Combine field definitions with state values
          const enrichedState = cleanedState.map(fieldState => {
            const fieldDef = formFields.find(
              f => f.databaseId === fieldState.id,
            );
            return {
              ...fieldState,
              label: fieldDef?.label,
              type: fieldDef?.type,
            };
          });

          updateGtagUserData(enrichedState);
          onSuccess();
          setSubmitted(true);
          setConfirmation(gfFormConfirmation);
          setLoading(false);
        } else {
          onError();
          setFieldErrors(errors);
          setLoading(false);
        }
      })
      .catch(error => {
        console.error(error);
      });
  };

  useImperativeHandle(innerRef, () => {
    return {
      handleSubmit: () => {
        if (submitRef.current) {
          submitRef.current.click();
        }
      },
    };
  }, []);

  const isTitleVisible = attributes.title && form.title;

  const [isConfirmationDirty, setIsConfirmationDirty] = useState(false);

  const scrollRef = useRef();

  useEffect(
    function scrollOnModeChange() {
      if (!preventConfirmation) {
        if (isSubmitted) {
          setIsConfirmationDirty(true);
          scrollRef.current?.scrollIntoView(true);
        } else if (isConfirmationDirty) {
          scrollRef.current?.scrollIntoView(true);
        }
      }
    },
    [isConfirmationDirty, isSubmitted, preventConfirmation],
  );

  return (
    <Form
      isDirty={isDirty}
      method="post"
      onChange={onChange}
      onSubmit={handleSubmit}
      scrollRef={scrollRef}
      withBackground={attributes.withBackground}
      withCustomStyle01={attributes.withCustomStyle01}
      withPadding={attributes.withPadding}
    >
      {isSubmitted && !preventConfirmation ? (
        <Confirmation content={confirmation.message} resetForm={resetForm} />
      ) : (
        <>
          {(isTitleVisible || form.description) && (
            <div className={styles.formDescription}>
              {isTitleVisible && <h3>{form.title}</h3>}
              {form.description && <p>{form.description}</p>}
            </div>
          )}

          {formFields.map((field, index) => (
            <GravityFormsField
              field={field}
              fieldErrors={fieldErrors}
              form={form}
              hiddenInputs={hiddenInputs}
              key={`id-${field?.databaseId}-${index}`}
            />
          ))}

          {attributes.withTermsAndConditions && (
            <DisclaimerTC fullWidth withBlockMargin />
          )}

          <div className={styles.submitWrapper}>
            <Button
              className={styles.submitButton}
              disabled={isLoading}
              ref={submitRef}
              rightIcon={isLoading ? null : 'send'}
              size="large"
              style={hideSubmitBtn ? { display: 'none' } : {}}
              type="submit"
            >
              {form?.button?.text || 'Submit'} {isLoading && <Loading />}
            </Button>
          </div>
        </>
      )}
    </Form>
  );
}
