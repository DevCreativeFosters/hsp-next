'use client';

import { useEffect, useMemo } from 'react';

import { usePathname, useRouter } from 'next/navigation';

import { useVehicleContext } from '@contexts/vehicle';

import { useIsMobile } from '@hooks/useIsMobile';

import constants from '@lib/constants';
import { getValueOrSlug } from '@lib/helpers';
import { trimSlash } from '@lib/trim-slash';
import { useVehicleSelection } from '@lib/use-vehicle-select';

import Button from '@components/button/button';
import Container from '@components/container/container';
import Select from '@components/form/select';

import styles from './choose-your-vehicle-block.module.scss';

// Mirrors the header "My vehicle" widget (components/choose-your-vehicle):
// make/model are written to the global vehicle context, and "View Products"
// saves the vehicle and opens /collections/{model}.
export default function ChooseYourVehicleBlock({
  makes: makersAndModels,
  variants,
}) {
  const path = usePathname();
  const router = useRouter();
  const isMobile = useIsMobile();

  const {
    handleSave,
    headerWidgetLoading,
    maker,
    model,
    setVariant,
    setVehicleSelection,
    variant,
  } = useVehicleContext();

  const {
    handleMakerChange,
    handleModelChange,
    handleVariantChange,
    makerSelectOptions,
    modelSelectOptions,
  } = useVehicleSelection(makersAndModels, setVehicleSelection, maker);

  const variantsNormalized = useMemo(
    () =>
      variants?.map(variant => ({
        label: variant.productName,
        value: variant.variantSlug,
      })),
    [variants],
  );

  const variantSlug = useMemo(() => path.split('/').pop(), [path]);

  useEffect(
    function setGlobalVariantStateBySlug() {
      variantsNormalized?.forEach(variant => {
        if (trimSlash(variant.value) === variantSlug) {
          setVariant(variant);
        }
      });
    },
    [setVariant, variantSlug, variantsNormalized],
  );

  const handleViewProducts = () => {
    handleSave({
      mainCategorySlug: path.split('/')[1],
      makeSlug: maker?.slug,
      modelSlug: model?.slug,
    });
    router.push(`/collections/${model.slug}`);
  };

  if (isMobile) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <Container>
        <div className={styles.form}>
          <Select
            className={styles.select}
            onChange={handleMakerChange}
            options={makerSelectOptions}
            placeholder={constants.SELECT_LABELS.MAKER}
            size="large"
            value={maker?.slug || null}
          />
          <Select
            className={styles.select}
            disabled={!modelSelectOptions.length}
            onChange={handleModelChange}
            options={modelSelectOptions}
            placeholder={constants.SELECT_LABELS.MODEL}
            size="large"
            value={model?.slug || null}
          />
          {variants?.length > 0 && (
            <Select
              className={styles.select}
              onChange={handleVariantChange}
              options={variantsNormalized}
              placeholder={constants.SELECT_LABELS.VARIANT}
              size="large"
              value={getValueOrSlug(variant) || null}
            />
          )}
          <Button
            className={styles.button}
            disabled={!model?.slug}
            isBusy={headerWidgetLoading}
            onClick={handleViewProducts}
            rightIcon="arrow-forward"
            size="large"
          >
            View Products
          </Button>
        </div>
      </Container>
    </div>
  );
}
