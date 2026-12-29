import { isPreconditionFailed } from "@/shared/api/httpError";
import { getSaveErrorMessage } from "@/shared/api/requestErrorMessages";

export function getSavePrintErrorMessage(error: unknown): string {
  return getSaveErrorMessage(error, {
    byStatus: {
      // The print goes with its work.
      404: "Принт уже удалён",
      // The work or a paper was deleted while the form was open.
      422: "Работа или бумага уже удалены. Обновите страницу и внесите изменения заново",
    },
    fallback: "Не удалось сохранить принт. Попробуйте ещё раз",
  });
}

/**
 * A new print: 412 says the work already has one, perhaps saved by an earlier try whose response
 * was lost, and the form opens it.
 */
export function getCreatePrintErrorMessage(error: unknown): string {
  return isPreconditionFailed(error)
    ? "У этой работы уже есть принт"
    : getSavePrintErrorMessage(error);
}

export function getDeletePrintErrorMessage(error: unknown): string {
  return getSaveErrorMessage(error, {
    byStatus: {
      404: "Принт уже удалён",
    },
    fallback: "Не удалось удалить принт. Попробуйте ещё раз",
  });
}
