import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { FormInput } from "@/components/FormInput";
import { FormTextarea } from "@/components/FormTextarea";
import { Button } from "@/components/ui/button";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { AppEvent } from "@/adapter/api/useEvents";

export type EventFormData = {
  title: string;
  description: string;
  location: string;
  startDatetime: string;
  endDatetime?: string;
  imageUrl: string; // nicht optional
};

export type EventModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: EventFormData) => void;
  initialValues: AppEvent | null;
};

const formSchema = z.object({
  title: z.string().min(1, "Titel ist erforderlich"),
  description: z.string().min(1, "Beschreibung ist erforderlich"),
  location: z.string().min(1, "Ort ist erforderlich"),
  startDatetime: z.string().min(1, "Startdatum ist erforderlich"),
  endDatetime: z.string().optional(),
  imageUrl: z.union([z.string().url(), z.literal("")]), // immer string
});

type FormValues = z.infer<typeof formSchema>;

export const EventModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialValues,
}: EventModalProps) => {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: initialValues?.title ?? "",
      description: initialValues?.description ?? "",
      location: initialValues?.location ?? "",
      startDatetime: initialValues?.startDatetime ? new Date(initialValues.startDatetime).toISOString().slice(0, 16) : "",
      endDatetime: initialValues?.endDatetime ? new Date(initialValues.endDatetime).toISOString().slice(0, 16) : "",
      imageUrl: initialValues?.imageUrl ?? "",
    },
  });

  const handleSubmit = (values: FormValues) => {
    onSubmit({
      ...values,
      startDatetime: new Date(values.startDatetime).toISOString(),
      endDatetime: values.endDatetime ? new Date(values.endDatetime).toISOString() : undefined,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>
            {initialValues ? "Event bearbeiten" : "Event erstellen"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <FormInput
              name="title"
              label="Titel"
              placeholder="Titel eingeben"
            />

            <FormTextarea
              name="description"
              label="Beschreibung"
              placeholder="Beschreibung eingeben"
              rows={3}
            />

            <FormInput
              name="location"
              label="Ort"
              placeholder="Ort eingeben"
            />

            <FormInput
              name="startDatetime"
              label="Startdatum"
              type="datetime-local"
            />

            <FormInput
              name="endDatetime"
              label="Enddatum"
              type="datetime-local"
            />

            <FormInput
              name="imageUrl"
              label="Bild-URL"
              placeholder="https://example.com/image.jpg"
            />

            <DialogFooter>
              <Button type="submit">
                {initialValues ? "Event bearbeiten" : "Event erstellen"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};