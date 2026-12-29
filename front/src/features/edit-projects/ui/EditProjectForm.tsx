import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";

import type { Project } from "@/entities/project";
import { type LanguageFormSlot, translationResources } from "@/entities/translation";
import type { Tagged } from "@/shared/api/http";
import { EditForm, useSavedForm } from "@/shared/ui/edit-form";
import {
  type ProjectFormValues,
  projectFormSchema,
  toProjectFormValues,
} from "../model/projectFormSchema";
import { saveProjectToastId, useSaveProject } from "../model/useSaveProject";
import { DeleteProjectPanel } from "./DeleteProjectPanel";
import { ProjectFields } from "./ProjectFields";

/** The texts of a project a person can edit in every language. */
const languageFields = [
  { key: "title", label: "Название" },
  { key: "description", label: "Описание", multiline: true },
];

interface EditProjectFormProps {
  className?: string;
  /** Puts the form beside its translations. */
  languageForm: LanguageFormSlot;
  /** The project as stored on the server when the form opens, with its ETag. */
  project: Tagged<Project>;
}

export function EditProjectForm({
  className,
  languageForm: LanguageForm,
  project,
}: EditProjectFormProps) {
  const form = useForm<ProjectFormValues>({
    defaultValues: toProjectFormValues(project.data),
    resolver: zodResolver(projectFormSchema),
  });
  const saveProject = useSaveProject(project.data.id);
  const { editForm, saved } = useSavedForm({
    form,
    initial: project,
    // The server replaces the whole project, its photos included, at once.
    save: (values, etag) => saveProject.mutateAsync({ etag, values }),
    toValues: toProjectFormValues,
    toastId: saveProjectToastId,
  });

  return (
    <LanguageForm resource={translationResources.project(project.data.id)} fields={languageFields}>
      {/* The fields read the form from the context. */}
      <FormProvider {...form}>
        <EditForm className={className} {...editForm}>
          <ProjectFields isSaving={editForm.isSaving} savedPhotos={saved.data.photos} />
        </EditForm>
      </FormProvider>
      <DeleteProjectPanel project={saved.data} />
    </LanguageForm>
  );
}
