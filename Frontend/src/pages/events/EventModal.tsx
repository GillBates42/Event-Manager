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
  endDatetime?: string;
  imageUrl?: string;
  tagIds: string[]; // Neu: Ausgewählte Tag-IDs
  participantIds: string[]; // Neu: Ausgewählte Participant-IDs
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
  imageUrl: z.string().url().optional().or(z.literal('')),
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
  // Tags und Participants laden
  const { data: tags = [] } = useTags();
  const { data: participants = [] } = useParticipants();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: initialValues?.title ?? "",
      description: initialValues?.description ?? "",
      location: initialValues?.location ?? "",
      startDatetime: initialValues?.startDatetime ? new Date(initialValues.startDatetime).toISOString().slice(0, 16) : "",
      endDatetime: initialValues?.endDatetime ? new Date(initialValues.endDatetime).toISOString().slice(0, 16) : "",
      imageUrl: initialValues?.imageUrl ?? "",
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
      endDatetime: values.endDatetime ? new Date(values.endDatetime).toISOString() : undefined,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {initialValues ? "Event bearbeiten" : "Event erstellen"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 gap-4">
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

              <div className="grid grid-cols-2 gap-4">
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
              </div>

              <FormInput
                name="imageUrl"
                label="Bild-URL"
                placeholder="https://example.com/image.jpg"
              />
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
                          form.setValue(
                            "tagIds",
                            currentTagIds.filter((id) => id !== tag.id)
                          );
                        }
                      }}
                    />
                    <label
                      htmlFor={`tag-${tag.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2"
                    >
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: tag.color }}
                      />
                      {tag.name}
                    </label>
                  </div>
                ))}
              </div>
              {tags.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Keine Tags verfügbar. Erstelle zuerst Tags.
                </p>
              )}
            </div>

            {/* Participants Auswahl */}
            <div className="space-y-3">
              <Label>Teilnehmer</Label>
              <div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto p-2 border rounded-md">
                {participants.map((participant) => (
                  <div key={participant.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`participant-${participant.id}`}
                      checked={(form.watch("participantIds") ?? []).includes(participant.id)}
                      onCheckedChange={(checked) => {
                        const currentParticipantIds = form.getValues("participantIds") ?? [];
                        if (checked) {
                          form.setValue("participantIds", [...currentParticipantIds, participant.id]);
                        } else {
                          form.setValue(
                            "participantIds",
                            currentParticipantIds.filter((id) => id !== participant.id)
                          );
                        }
                      }}
                    />
                    <label
                      htmlFor={`participant-${participant.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {participant.name} ({participant.email})
                    </label>
                  </div>
                ))}
              </div>
              {participants.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Keine Teilnehmer verfügbar. Erstelle zuerst Teilnehmer.
                </p>
              )}
            </div>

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