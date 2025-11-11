import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { AppTag } from "@/adapter/api/useTags";
import { AppParticipant } from "@/adapter/api/useParticipants";
import { useMemo } from "react";

export type EventFilterState = {
  title?: string;
  location?: string;
  dateFrom?: string; // ISO date (yyyy-MM-dd)
  dateTo?: string;   // ISO date (yyyy-MM-dd)
  tagIds?: string[];
  participantIds?: string[];
  onlyHolidays?: boolean;
};

type Props = {
  value: EventFilterState;
  onChange: (next: EventFilterState) => void;
  tags: AppTag[];
  participants: AppParticipant[];
};

export function EventFilters({ value, onChange, tags, participants }: Props) {
  const { title, location, dateFrom, dateTo, tagIds = [], participantIds = [], onlyHolidays = false } = value;

  const sortedTags = useMemo(() => [...(tags ?? [])].sort((a, b) => a.name.localeCompare(b.name)), [tags]);
  const sortedParticipants = useMemo(
    () => [...(participants ?? [])].sort((a, b) => a.name.localeCompare(b.name)),
    [participants]
  );

  const onToggleId = (key: "tagIds" | "participantIds", id: string) => {
    const current = new Set(value[key] ?? []);
    if (current.has(id)) current.delete(id); else current.add(id);
    onChange({ ...value, [key]: Array.from(current) });
  };

  const onClear = () => {
    onChange({ title: "", location: "", dateFrom: "", dateTo: "", tagIds: [], participantIds: [], onlyHolidays: false });
  };

  return (
    <div className="mb-4 rounded-md border p-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <Label htmlFor="filter-title">Titel</Label>
          <Input
            id="filter-title"
            placeholder="z.B. Sommerfest"
            value={title ?? ""}
            onChange={(e) => onChange({ ...value, title: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="filter-location">Ort</Label>
          <Input
            id="filter-location"
            placeholder="z.B. Berlin"
            value={location ?? ""}
            onChange={(e) => onChange({ ...value, location: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="filter-date-from">Von (Datum)</Label>
          <Input
            id="filter-date-from"
            type="date"
            value={dateFrom ?? ""}
            onChange={(e) => onChange({ ...value, dateFrom: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="filter-date-to">Bis (Datum)</Label>
          <Input
            id="filter-date-to"
            type="date"
            value={dateTo ?? ""}
            onChange={(e) => onChange({ ...value, dateTo: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Tags</Label>
          <div className="mt-2 max-h-40 overflow-auto rounded-md border p-2 space-y-2">
            {sortedTags.length === 0 && (
              <div className="text-sm text-muted-foreground">Keine Tags vorhanden</div>
            )}
            {sortedTags.map((t) => (
              <label key={t.id} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox
                  checked={tagIds.includes(t.id)}
                  onCheckedChange={() => onToggleId("tagIds", t.id)}
                />
                <span className="inline-flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 rounded"
                    style={{ backgroundColor: t.color }}
                    aria-hidden
                  />
                  {t.name}
                </span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <Label>Teilnehmer</Label>
          <div className="mt-2 max-h-40 overflow-auto rounded-md border p-2 space-y-2">
            {sortedParticipants.length === 0 && (
              <div className="text-sm text-muted-foreground">Keine Teilnehmer vorhanden</div>
            )}
            {sortedParticipants.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox
                  checked={participantIds.includes(p.id)}
                  onCheckedChange={() => onToggleId("participantIds", p.id)}
                />
                {p.name}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={onlyHolidays} onCheckedChange={() => onChange({ ...value, onlyHolidays: !onlyHolidays })} />
          Nur Termine an Feiertagen anzeigen
        </label>
        <Button variant="secondary" onClick={onClear}>Zurücksetzen</Button>
      </div>
    </div>
  );
}
