import { z } from "zod";

import { workFormats, workSaleStatuses } from "#modules/gallery/works/schema";
import { workSorts } from "#modules/gallery/works/sorting";
import { workOrientations, workSizeClasses } from "#modules/gallery/works/traits";
import { pageQueryShape } from "#shared/http/pagination";
import { languageQuerySchema } from "#shared/i18n/language-query";

/** How many works a page has when a client does not say. */
const defaultWorksPerPage = 24;

/** The most values a client may ask for in one filter. */
const maxFilterValues = 100;

/**
 * The values asked for in a filter: the parameter repeated, `?color=a&color=b`, any of which a
 * work may have; none without it.
 */
function filterValues<Value extends z.ZodType<string>>(value: Value) {
  return z.preprocess(
    (raw) => (raw === undefined ? [] : [raw].flat()),
    z.array(value).max(maxFilterValues),
  );
}

/**
 * The query of the list of works: its language, the values asked for in each filter, the order and
 * the page. An id that names nothing is a value no work has, not an error.
 */
export const workListQuerySchema = languageQuerySchema.extend({
  color: filterValues(z.uuid()),
  format: filterValues(z.enum(workFormats)),
  material: filterValues(z.uuid()),
  orientation: filterValues(z.enum(workOrientations)),
  palette: filterValues(z.uuid()),
  saleStatus: filterValues(z.enum(workSaleStatuses)),
  section: filterValues(z.uuid()),
  size: filterValues(z.enum(workSizeClasses)),
  sort: z.enum(workSorts).optional(),
  ...pageQueryShape(defaultWorksPerPage),
});

export type WorkListQueryParams = z.infer<typeof workListQuerySchema>;
