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
import { useState, Fragment } from "react";

export type EventTableProps = {
  data: AppEvent[];
  onClickDeleteEvent?: (event: AppEvent) => void;
  onClickUpdateEvent?: (event: AppEvent) => void;
};

export const EventTable = ({
  data,
  onClickDeleteEvent,
  onClickUpdateEvent,
}: EventTableProps) => {
    // Set der expandierten Event-IDs
    const [expanded, setExpanded] = useState<Set<string>>(new Set());

    const toggleDetails = (id: string) => {
      setExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id); else next.add(id);
        return next;
      });
    };

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Titel</TableHead>
            <TableHead>Erstellt am</TableHead>
            <TableHead>Aktualisiert am</TableHead>
            <TableHead className="w-[180px]">Aktionen</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((event) => {
            const isExpanded = expanded.has(event.id);
            return (
              <Fragment key={event.id}>
                <TableRow>
                  <TableCell className="font-medium">{event.title}</TableCell>
                  <TableCell>
                    {event.createdAt ? new Date(event.createdAt).toLocaleDateString('de-DE') : '-'}
                  </TableCell>
                  <TableCell>
                    {event.updatedAt ? new Date(event.updatedAt).toLocaleDateString('de-DE') : '-'}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => toggleDetails(event.id)}
                        aria-label={isExpanded ? "Details verbergen" : "Details anzeigen"}
                      >
                        {isExpanded ? "Schließen" : "Details"}
                      </Button>
                          {event.holidayInfo && (
                            <span
                              className={`inline-flex items-center rounded px-2 py-1 text-xs font-medium border ${event.holidayInfo.isHoliday ? 'bg-red-600 text-white border-red-600' : 'bg-gray-200 text-gray-800 border-gray-300'}`}
                              title={event.holidayInfo.isHoliday ? `Feiertag: ${event.holidayInfo.name}` : 'Kein Feiertag'}
                            >
                              {event.holidayInfo.isHoliday ? (event.holidayInfo.name ?? 'Feiertag') : 'Kein Feiertag'}
                            </span>
                          )}
                      {onClickUpdateEvent && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onClickUpdateEvent(event)}
                          aria-label="Event bearbeiten"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                      {onClickDeleteEvent && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onClickDeleteEvent(event)}
                          aria-label="Event löschen"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
                {isExpanded && (
                  <TableRow className="bg-muted/30">
                    <TableCell colSpan={2} className="pt-0 pb-4">
                      <div className="space-y-3 text-sm">
                        <div>
                          <span className="font-semibold">Beschreibung:</span>{" "}
                          {event.description || <span className="text-muted-foreground">Keine Beschreibung</span>}
                        </div>
                        <div>
                          <span className="font-semibold">Ort:</span>{" "}
                          {event.location || <span className="text-muted-foreground">Kein Ort</span>}
                        </div>
                        <div>
                          <span className="font-semibold">Startdatum:</span>{" "}
                          {event.startDatetime ? format(new Date(event.startDatetime), "HH:mm dd.MM.yyyy") : <span className="text-muted-foreground">Unbekannt</span>}
                        </div>
                        {event.holidayInfo && (
                          <div>
                            <span className="font-semibold">Feiertag:</span>{" "}
                            {event.holidayInfo.isHoliday ? (
                              <span className="text-red-600 font-medium">{event.holidayInfo.name ?? 'Feiertag'}</span>
                            ) : (
                              <span className="text-muted-foreground">Nein</span>
                            )}
                          </div>
                        )}
                        <div>
                          <span className="font-semibold">Tags:</span>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {event.eventToTags?.filter(tr => tr.tag).map(tagRelation => {
                              const tag = tagRelation.tag!;
                              return (
                                <span
                                  key={tag.id}
                                  className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium max-w-[140px] truncate"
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
                        </div>
                        <div>
                          <span className="font-semibold">Teilnehmer:</span>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {event.eventToParticipants?.filter(pr => pr.participant).map(participantRelation => {
                              const participant = participantRelation.participant!;
                              return (
                                <span
                                  key={participant.id}
                                  className="inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800 max-w-[140px] truncate"
                                  title={`${participant.name}`}
                                >
                                  {participant.name}
                                </span>
                              );
                            })}
                            {(!event.eventToParticipants || event.eventToParticipants.filter(pr => pr.participant).length === 0) && (
                              <span className="text-xs text-muted-foreground">Keine Teilnehmer</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    );
  };
 