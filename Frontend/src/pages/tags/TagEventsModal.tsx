import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EventTable } from "@/pages/events/EventTable";
import type { AppTag } from "@/adapter/api/useTags";
import { useTagEvents } from "@/adapter/api/useTagEvents";

type Props = {
  tag: AppTag | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function TagEventsModal({ tag, open, onOpenChange }: Props) {
  const { data: events, loading, error } = useTagEvents(open ? tag?.id ?? null : null, { withRelations: true });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Events für Tag: {tag?.name}</DialogTitle>
        </DialogHeader>
        {loading && <div>Loading...</div>}
        {error && <div className="text-red-500">{error}</div>}
        {!loading && !error && (
          <EventTable
            data={events ?? []}
            onClickDeleteEvent={() => { /* optional: aus Modal nicht löschbar */ }}
            onClickUpdateEvent={() => { /* optional: aus Modal nicht editierbar */ }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
