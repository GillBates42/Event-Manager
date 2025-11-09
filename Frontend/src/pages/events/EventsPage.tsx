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

  const onCreateEvent = async (data: EventFormData) => {
    createEvent(data);
    setDialogIsOpen(false);
  };

  const onUpdateEvent = async (data: EventFormData) => {
    if (!eventToBeUpdated) return;
    updateEvent({ id: eventToBeUpdated.id, ...data });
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
          initialValues={eventToBeUpdated}
          isOpen={dialogIsOpen}
          onClose={() => setDialogIsOpen(false)}
          onSubmit={eventToBeUpdated ? onUpdateEvent : onCreateEvent}
        />
      )}
      <Button onClick={() => setDialogIsOpen(true)}>New Event</Button>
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