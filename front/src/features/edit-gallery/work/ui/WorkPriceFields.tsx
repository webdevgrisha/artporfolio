import React from "react";
import {
  type FieldPathByValue,
  type FieldValues,
  type PathValue,
  useFormContext,
  useFormState,
  useWatch,
} from "react-hook-form";

import type { CurrencyRates } from "@/entities/currency";
import { Input } from "@/shared/ui/input";

import { tidyPriceText } from "../model/workPriceInput";
import { FinalPrice } from "./FinalPrice";
import { WorkCurrencyPrices } from "./WorkCurrencyPrices";
import styles from "./WorkFields.module.css";

/**
 * The fields of one price in a form: of the original, of each copy of the edition, or of each print
 * of a size on a paper. Both hold text as typed.
 */
interface PriceFieldNames<TValues extends FieldValues> {
  price: FieldPathByValue<TValues, string>;
  discount: FieldPathByValue<TValues, string>;
}

interface WorkPriceFieldsProps<TValues extends FieldValues> {
  isSaving: boolean;
  names: PriceFieldNames<TValues>;
  /** The hint of the price: «Необязательно» where it may be empty. */
  priceHint?: string;
  /** How many units of each currency in use one US dollar buys. */
  rates: CurrencyRates["rates"];
}

/**
 * A price in dollars and its discount, with what they come to after the discount and in every
 * currency with a rate, as the site will show it.
 */
export function WorkPriceFields<TValues extends FieldValues>({
  isSaving,
  names,
  priceHint,
  rates,
}: WorkPriceFieldsProps<TValues>) {
  const { control, getFieldState, register, setValue } = useFormContext<TValues>();
  const formState = useFormState({ control });
  // By the path, as a price may be of a size in a list.
  const priceState = getFieldState(names.price, formState);
  const discountState = getFieldState(names.discount, formState);
  // A discount needs a price, so typing the price checks the discount again.
  const priceField = register(names.price, { deps: [names.discount] });
  const discountField = register(names.discount);
  // The names hold text, which react-hook-form cannot tell through a type parameter.
  const price = useWatch({ control, name: names.price }) as string;
  const discountPercent = useWatch({ control, name: names.discount }) as string;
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
          disabled={isSaving}
          error={priceState.error?.message}
          isModified={priceState.isDirty}
          {...priceField}
          onBlur={(event) => {
            // Split into thousands as a saved price is shown, without marking an unchanged one.
            setValue(
              names.price,
              tidyPriceText(event.target.value) as PathValue<TValues, typeof names.price>,
              {
                shouldDirty: true,
              },
            );
            void priceField.onBlur(event);
          }}
        />
        <Input
          id={discountId}
          className={styles.discount}
          label="Скидка, %"
          hint="Необязательно"
          inputMode="numeric"
          autoComplete="off"
          disabled={isSaving}
          error={discountState.error?.message}
          isModified={discountState.isDirty}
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
