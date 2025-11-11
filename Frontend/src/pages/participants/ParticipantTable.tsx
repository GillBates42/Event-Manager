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
import type { AppParticipant } from "@/adapter/api/useParticipants";

export type ParticipantTableProps = {
  data: AppParticipant[];
  onClickDeleteParticipant: (participant: AppParticipant) => void;
  onClickUpdateParticipant: (participant: AppParticipant) => void;
  onClickShowDetails?: (participant: AppParticipant) => void;
};

export const ParticipantTable = ({
  data,
  onClickDeleteParticipant,
  onClickUpdateParticipant,
  onClickShowDetails,
}: ParticipantTableProps) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Erstellt am</TableHead>
          <TableHead>Aktualisiert am</TableHead>
          <TableHead>Aktionen</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((participant) => (
          <TableRow key={participant.id}>
            <TableCell className="font-medium">{participant.name}</TableCell>
            <TableCell>
              {participant.createdAt ? new Date(participant.createdAt).toLocaleDateString('de-DE') : '-'}
            </TableCell>
            <TableCell>
              {participant.updatedAt ? new Date(participant.updatedAt).toLocaleDateString('de-DE') : '-'}
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-2">
                {onClickShowDetails && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onClickShowDetails(participant)}
                    aria-label="Teilnehmer-Details anzeigen"
                  >
                    Details
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onClickDeleteParticipant(participant)}
                  aria-label="Teilnehmer löschen"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onClickUpdateParticipant(participant)}
                  aria-label="Teilnehmer bearbeiten"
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