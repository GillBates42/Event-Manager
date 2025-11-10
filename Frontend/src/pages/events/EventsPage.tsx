import { BaseLayout } from "@/components/BaseLayout";
import { useCallback, useState } from "react";
import { EventTable } from "@/pages/events/EventTable";
import { EventModal, type EventFormData } from "@/pages/events/EventModal";
import { Button } from "@/components/ui/button";
import {
  type AppEvent,
  useEvents,
  useCreateEvent,
  useDeleteEvent,
  useUpdateEvent,
} from "@/adapter/api/useEvents";

export const EventsPage = () => {
  const [dialogIsOpen, setDialogIsOpen] = useState(false);
  const [eventToBeUpdated, setEventToBeUpdated] = useState<AppEvent | null>(null);

  const { data, isLoading } = useEvents();
  const { mutate: createEvent } = useCreateEvent();
  const { mutate: deleteEvent } = useDeleteEvent();
  const { mutate: updateEvent } = useUpdateEvent();

  // Hilfsfunktion: FormData -> API Payload (Create/Update)
  const mapFormDataToPayload = (data: EventFormData) => ({
    title: data.title!,
    description: data.description!,
    location: data.location!,
    imageUrl: data.imageUrl!,
    startDatetime: data.startDatetime!,
    endDatetime: data.endDatetime ?? undefined,
    tagIds: data.tagIds ?? [],
    participantIds: data.participantIds ?? [],
  });

  const onCreateEvent = async (data: EventFormData) => {
    const payload = mapFormDataToPayload(data);
    createEvent(payload);
    setDialogIsOpen(false);
    setEventToBeUpdated(null);
  };

  const onUpdateEvent = async (data: EventFormData) => {
    if (!eventToBeUpdated) return;
    const payload = mapFormDataToPayload(data);
    updateEvent({ id: eventToBeUpdated.id, ...payload });
    setDialogIsOpen(false);
    setEventToBeUpdated(null);
  };

  const onClickUpdateEvent = useCallback(async (event: AppEvent) => {
    setEventToBeUpdated(event);
    setDialogIsOpen(true);
  }, []);

  return (
    <BaseLayout>
      <h1 className="text-2xl font-bold mb-4">Events</h1>
      {dialogIsOpen && (
        <EventModal
          initialValues={eventToBeUpdated} // direkt weitergeben
          isOpen={dialogIsOpen}
          onClose={() => {
            setDialogIsOpen(false);
            setEventToBeUpdated(null);
          }}
          onSubmit={eventToBeUpdated ? onUpdateEvent : onCreateEvent}
        />
      )}
      <Button
        onClick={() => {
          setEventToBeUpdated(null); // wichtig beim Neu-Erstellen
          setDialogIsOpen(true);
        }}
      >
        New Event
      </Button>
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <EventTable
          data={data ?? []}
          onClickDeleteEvent={(event) => deleteEvent(event.id)}
          onClickUpdateEvent={onClickUpdateEvent}
        />
      )}
    </BaseLayout>
  );
};
