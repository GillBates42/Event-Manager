import { BaseLayout } from "@/components/BaseLayout";
import { useCallback, useEffect, useMemo, useState } from "react";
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
import { useTags } from "@/adapter/api/useTags";
import { useParticipants } from "@/adapter/api/useParticipants";
import { EventFilters, type EventFilterState } from "@/pages/events/EventFilters";
import { useSearchParams } from "react-router-dom";

export const EventsPage = () => {
  const [dialogIsOpen, setDialogIsOpen] = useState(false);
  const [eventToBeUpdated, setEventToBeUpdated] = useState<AppEvent | null>(null);

  const { data, isLoading } = useEvents({ withHolidays: true });
  const { mutate: createEvent } = useCreateEvent();
  const { mutate: deleteEvent } = useDeleteEvent();
  const { mutate: updateEvent } = useUpdateEvent();
  const { data: tags = [] } = useTags();
  const { data: participants = [] } = useParticipants();

  const [searchParams, setSearchParams] = useSearchParams();

  // URL <-> State helper
  const parseParamsToState = (): EventFilterState => {
    const title = searchParams.get("title") ?? "";
    const location = searchParams.get("location") ?? "";
    const dateFrom = searchParams.get("dateFrom") ?? "";
    const dateTo = searchParams.get("dateTo") ?? "";
    const tagsParam = searchParams.get("tags") ?? ""; // comma-separated
    const participantsParam = searchParams.get("participants") ?? ""; // comma-separated
    const onlyHolidays = searchParams.get("onlyHolidays") === "true";
    const tagIds = tagsParam ? tagsParam.split(",").filter(Boolean) : [];
    const participantIds = participantsParam ? participantsParam.split(",").filter(Boolean) : [];
    return { title, location, dateFrom, dateTo, tagIds, participantIds, onlyHolidays };
  };

  const [filters, setFilters] = useState<EventFilterState>(() => parseParamsToState());

  // Keep URL in sync when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.title) params.set("title", filters.title);
    if (filters.location) params.set("location", filters.location);
    if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
    if (filters.dateTo) params.set("dateTo", filters.dateTo);
    if (filters.tagIds && filters.tagIds.length > 0) params.set("tags", filters.tagIds.join(","));
    if (filters.participantIds && filters.participantIds.length > 0) params.set("participants", filters.participantIds.join(","));
    if (filters.onlyHolidays) params.set("onlyHolidays", "true");
    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  // Re-parse when URL changes externally (e.g., back/forward)
  useEffect(() => {
    setFilters(parseParamsToState());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Hilfsfunktion: FormData -> API Payload (Create/Update)
  const mapFormDataToPayload = (data: EventFormData) => ({
    title: data.title!,
    description: data.description!,
    location: data.location!,
    startDatetime: data.startDatetime!,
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

  // Filtering logic (AND-combined)
  const filteredData = useMemo(() => {
    if (!data) return [] as AppEvent[];

    const normalize = (s?: string) => (s ?? "").toLowerCase();

    const fromDate = filters.dateFrom ? new Date(filters.dateFrom + "T00:00:00") : null;
    const toDate = filters.dateTo ? new Date(filters.dateTo + "T23:59:59.999") : null;

    const requiredTagIds = new Set(filters.tagIds ?? []);
    const requiredParticipantIds = new Set(filters.participantIds ?? []);

    return data.filter((ev) => {
      // Title filter
      if (filters.title && !normalize(ev.title).includes(normalize(filters.title))) return false;
      // Location filter
      if (filters.location && !normalize(ev.location).includes(normalize(filters.location))) return false;
      // Date range filter
      if ((fromDate || toDate) && ev.startDatetime) {
        const d = new Date(ev.startDatetime);
        if (fromDate && d < fromDate) return false;
        if (toDate && d > toDate) return false;
      }
      // Holiday filter
      if (filters.onlyHolidays) {
        if (!ev.holidayInfo?.isHoliday) return false;
      }
      // Tags (must contain all selected)
      if (requiredTagIds.size > 0) {
        const evTagIds = new Set((ev.eventToTags ?? []).map((tr) => tr.tag?.id).filter(Boolean) as string[]);
        for (const id of requiredTagIds) if (!evTagIds.has(id)) return false;
      }
      // Participants (must contain all selected)
      if (requiredParticipantIds.size > 0) {
        const evParticipantIds = new Set((ev.eventToParticipants ?? []).map((pr) => pr.participant?.id).filter(Boolean) as string[]);
        for (const id of requiredParticipantIds) if (!evParticipantIds.has(id)) return false;
      }
      return true;
    });
  }, [data, filters]);

  return (
    <BaseLayout>
      <h1 className="text-2xl font-bold mb-4">Events</h1>
      <EventFilters value={filters} onChange={setFilters} tags={tags} participants={participants} />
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
        Neues Event erstellen
      </Button>
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <EventTable
          data={filteredData}
          onClickDeleteEvent={(event) => deleteEvent(event.id)}
          onClickUpdateEvent={onClickUpdateEvent}
        />
      )}
    </BaseLayout>
  );
};
