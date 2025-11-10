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
          <TableHead className="max-w-[200px]">Beschreibung</TableHead>
          <TableHead>Ort</TableHead>
          <TableHead>Startdatum</TableHead>
          <TableHead className="w-[150px]">Tags</TableHead>
          <TableHead className="w-[150px]">Teilnehmer</TableHead>
          <TableHead className="w-[100px]">Aktionen</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((event) => (
          <TableRow key={event.id}>
            <TableCell className="font-medium">{event.title}</TableCell>
            <TableCell className="max-w-[200px] truncate">
              {event.description}
            </TableCell>
            <TableCell>{event.location}</TableCell>
            <TableCell>
              {format(new Date(event.startDatetime), "HH:mm dd.MM.yyyy")}
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {event.eventToTags
                  ?.filter((tr) => tr.tag) // nur solche mit geladenem Tag
                  .map((tagRelation) => {
                    const tag = tagRelation.tag!;
                    return (
                      <span
                        key={tag.id}
                        className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium max-w-[120px] truncate"
                        style={{
                          backgroundColor: tag.color,
                          color: "white",
                          border: `1px solid ${tag.color}`,
                        }}
                        title={tag.name}
                      >
                        {tag.name}
                      </span>
                    );
                  })}
                {(!event.eventToTags || event.eventToTags.filter(tr => tr.tag).length === 0) && (
                  <span className="text-xs text-muted-foreground">Keine Tags</span>
                )}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {event.eventToParticipants
                  ?.filter((pr) => pr.participant)
                  .map((participantRelation) => {
                    const participant = participantRelation.participant!;
                    return (
                      <span
                        key={participant.id}
                        className="inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800 max-w-[120px] truncate"
                        title={`${participant.name} (${participant.email})`}
                      >
                        {participant.name}
                      </span>
                    );
                  })}
                {(!event.eventToParticipants || event.eventToParticipants.filter(pr => pr.participant).length === 0) && (
                  <span className="text-xs text-muted-foreground">Keine Teilnehmer</span>
                )}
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