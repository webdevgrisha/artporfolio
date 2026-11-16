import React from "react";
import { useFormContext, useFormState, useWatch } from "react-hook-form";

import { Input } from "@/shared/ui/input";

import type { WorkReferences } from "../model/useWorkReferences";
import type { WorkFormValues } from "../model/workFormSchema";
import { FinalPrice } from "./FinalPrice";
import { WorkCurrencyPrices } from "./WorkCurrencyPrices";
import styles from "./WorkFields.module.css";

/** The fields of one price: of the original, of each copy of the edition, or of each print. */
type PriceFieldNames =
  | { price: "originalPrice"; discount: "originalDiscount" }
  | { price: "editionPrice"; discount: "editionDiscount" }
  | { price: "printPrice"; discount: "printDiscount" };

interface WorkPriceFieldsProps {
  isSaving: boolean;
  names: PriceFieldNames;
  /** The hint of the price: «Необязательно» where it may be empty. */
  priceHint?: string;
  rates: WorkReferences["rates"];
}

/**
 * A price in dollars and its discount, with what they come to after the discount and in every
 * currency with a rate, as the site will show it.
 */
export function WorkPriceFields({ isSaving, names, priceHint, rates }: WorkPriceFieldsProps) {
  const { control, register } = useFormContext<WorkFormValues>();
  const { dirtyFields, errors } = useFormState({ control });
  // A discount needs a price, so typing the price checks the discount again.
  const priceField = register(names.price, { deps: [names.discount] });
  const discountField = register(names.discount);
  const price = useWatch({ control, name: names.price });
  const discountPercent = useWatch({ control, name: names.discount });
  const priceId = React.useId();
  const discountId = React.useId();

  return (
    <div className={styles.priceBox}>
      <div className={styles.price}>
        <Input
          id={priceId}
          className={styles.amount}
          label="Цена, $"
          hint={priceHint}
          inputMode="numeric"
          autoComplete="off"
          placeholder="1 500"
          disabled={isSaving}
          error={errors[names.price]?.message}
          isModified={Boolean(dirtyFields[names.price])}
          {...priceField}
        />
        <Input
          id={discountId}
          className={styles.discount}
          label="Скидка, %"
          hint="Необязательно"
          inputMode="numeric"
          autoComplete="off"
          placeholder="10"
          disabled={isSaving}
          error={errors[names.discount]?.message}
          isModified={Boolean(dirtyFields[names.discount])}
          {...discountField}
        />
      </div>
      <FinalPrice
        price={price}
        discountPercent={discountPercent}
        sourceIds={`${priceId} ${discountId}`}
      />
      <WorkCurrencyPrices price={price} discountPercent={discountPercent} rates={rates} />
    </div>
  );
}
