import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";
import type { AppEvent } from "@/adapter/api/useEvents";

export type EventTableProps = {
  data: AppEvent[];
  onClickDeleteEvent: (event: AppEvent) => void;
  onClickUpdateEvent: (event: AppEvent) => void;
};

export const EventTable = ({
  data,
  onClickDeleteEvent,
  onClickUpdateEvent,
}: EventTableProps) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Titel</TableHead>
          <TableHead>Beschreibung</TableHead>
          <TableHead>Ort</TableHead>
          <TableHead>Startdatum</TableHead>
          <TableHead>Tags</TableHead>
          <TableHead>Teilnehmer</TableHead>
          <TableHead>Aktionen</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((event) => (
          <TableRow key={event.id}>
            <TableCell>{event.title}</TableCell>
            <TableCell>{event.description}</TableCell>
            <TableCell>{event.location}</TableCell>
            <TableCell>
              {format(new Date(event.startDatetime), "HH:mm dd.MM.yyyy")}
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {event.eventToTags
                  ?.filter((tr) => tr.tag) // nur Relationen mit geladenem Tag
                  .map((tr) => {
                    const tag = tr.tag!; // nach Filter sicher
                    return (
                      <span
                        key={tag.id}
                        className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                        style={{ backgroundColor: tag.color, color: "white" }}
                      >
                        {tag.name}
                      </span>
                    );
                  })}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {event.eventToParticipants
                  ?.filter((pr) => pr.participant)
                  .map((pr) => {
                    const p = pr.participant!;
                    return (
                      <span
                        key={p.id}
                        className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800"
                      >
                        {p.name}
                      </span>
                    );
                  })}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex space-x-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onClickDeleteEvent(event)}
                  aria-label="Event löschen"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onClickUpdateEvent(event)}
                  aria-label="Event bearbeiten"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};