import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { AppParticipant } from "@/adapter/api/useParticipants";
import { useEvents } from "@/adapter/api/useEvents";
import { format } from "date-fns";

type Props = {
  participant: AppParticipant | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ParticipantDetailModal({ participant, open, onOpenChange }: Props) {
  const { data: events, isLoading, error } = useEvents();

  const participantEvents = (events ?? []).filter((ev) =>
    ev.eventToParticipants?.some((pr) => pr.participant?.id === participant?.id)
  );

  const now = new Date();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Events von: {participant?.name}</DialogTitle>
        </DialogHeader>
        {isLoading && <div>Loading...</div>}
        {error && <div className="text-red-500">Fehler beim Laden der Events</div>}
        {!isLoading && !error && (
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Titel</TableHead>
                  <TableHead>Start</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {participantEvents.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-muted-foreground text-center">
                      Keine Events vorhanden
                    </TableCell>
                  </TableRow>
                )}
                {participantEvents.map((ev) => {
                  const start = ev.startDatetime ? new Date(ev.startDatetime) : null;
                  const isPast = start ? start < now : false;
                  return (
                    <TableRow key={ev.id}>
                      <TableCell className="font-medium">{ev.title}</TableCell>
                      <TableCell>
                        {start ? format(start, "HH:mm dd.MM.yyyy") : <span className="text-muted-foreground">Unbekannt</span>}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            isPast ? "bg-gray-200 text-gray-800" : "bg-green-600 text-white"
                          }`}
                        >
                          {isPast ? "Vergangen" : "Bevorstehend"}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
