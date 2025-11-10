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
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { AppEvent } from "@/adapter/api/useEvents";
import { useTags } from "@/adapter/api/useTags";
import { useParticipants } from "@/adapter/api/useParticipants";

export type EventFormData = {
  title: string;
  description: string;
  location: string;
  startDatetime: string;
  tagIds: string[];
  participantIds: string[];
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
  tagIds: z.array(z.string()).default([]),
  participantIds: z.array(z.string()).default([]),
});

type FormValues = z.input<typeof formSchema>;

export const EventModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialValues,
}: EventModalProps) => {
  const { data: tags = [] } = useTags();
  const { data: participants = [] } = useParticipants();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: initialValues?.title ?? "",
      description: initialValues?.description ?? "",
      location: initialValues?.location ?? "",
      startDatetime: initialValues?.startDatetime ? new Date(initialValues.startDatetime).toISOString().slice(0, 16) : "",
      tagIds: initialValues?.eventToTags?.map(et => et.tag?.id).filter(Boolean) as string[] ?? [],
      participantIds: initialValues?.eventToParticipants?.map(ep => ep.participant?.id).filter(Boolean) as string[] ?? [],
    },
  });

  const handleSubmit = (values: FormValues) => {
    const {
      tagIds = [],
      participantIds = [],
      ...rest
    } = values;

    onSubmit({
      ...rest,
      tagIds,
      participantIds,
      startDatetime: new Date(values.startDatetime).toISOString(),
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{initialValues ? "Event bearbeiten" : "Neues Event"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)}>
            <div className="space-y-4">
              <FormInput name="title" label="Titel" placeholder="Titel des Events" />
              <FormTextarea name="description" label="Beschreibung" placeholder="Beschreibung des Events" />
              <div className="grid grid-cols-2 gap-4">
                <FormInput name="location" label="Ort" placeholder="Ort des Events" />
                <FormInput name="startDatetime" label="Startdatum" type="datetime-local" />
              </div>

              {/* Tags Auswahl */}
              <div className="space-y-3">
                <Label>Tags</Label>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto p-2 border rounded-md">
                  {tags.map((tag) => (
                    <div key={tag.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`tag-${tag.id}`}
                        checked={(form.watch("tagIds") ?? []).includes(tag.id)}
                        onCheckedChange={(checked) => {
                          const currentTagIds = form.getValues("tagIds") ?? [];
                          if (checked) {
                            form.setValue("tagIds", [...currentTagIds, tag.id]);
                          } else {
                            form.setValue("tagIds", currentTagIds.filter(id => id !== tag.id));
                          }
                        }}
                      />
                      <Label htmlFor={`tag-${tag.id}`}>{tag.name}</Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Participants Auswahl */}
              <div className="space-y-3">
                <Label>Teilnehmer</Label>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto p-2 border rounded-md">
                  {participants.map((p) => (
                    <div key={p.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`participant-${p.id}`}
                        checked={(form.watch("participantIds") ?? []).includes(p.id)}
                        onCheckedChange={(checked) => {
                          const current = form.getValues("participantIds") ?? [];
                          form.setValue(
                            "participantIds",
                            checked ? [...current, p.id] : current.filter(id => id !== p.id)
                          );
                        }}
                      />
                      <Label htmlFor={`participant-${p.id}`}>{p.name}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter className="mt-6">
              <Button type="button" variant="secondary" onClick={onClose}>Abbrechen</Button>
              <Button type="submit">{initialValues ? "Speichern" : "Erstellen"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};