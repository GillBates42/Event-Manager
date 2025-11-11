import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash2 } from "lucide-react";
import type { AppTag } from "@/adapter/api/useTags";

export type TagTableProps = {
  data: AppTag[];
  onClickDeleteTag: (tag: AppTag) => void;
  onClickUpdateTag: (tag: AppTag) => void;
  onClickShowEvents?: (tag: AppTag) => void;
};

export const TagTable = ({
  data,
  onClickDeleteTag,
  onClickUpdateTag,
  onClickShowEvents,
}: TagTableProps) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Farbe</TableHead>
          <TableHead>Erstellt am</TableHead>
          <TableHead>Aktualisiert am</TableHead>
          <TableHead>Aktionen</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((tag) => (
          <TableRow key={tag.id}>
            <TableCell className="font-medium">{tag.name}</TableCell>
            <TableCell>
              <div
                className="w-8 h-8 rounded-full border"
                style={{ 
                  backgroundColor: tag.color,
                  color: 'white',
                  border: `4px solid ${tag.color}`,
                }}
              />
            </TableCell>
            <TableCell>
              {tag.createdAt ? new Date(tag.createdAt).toLocaleDateString('de-DE') : '-'}
            </TableCell>
            <TableCell>
              {tag.updatedAt ? new Date(tag.updatedAt).toLocaleDateString('de-DE') : '-'}
            </TableCell>
            <TableCell>
              <div className="flex space-x-2">
                {onClickShowEvents && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onClickShowEvents(tag)}
                    aria-label="Events anzeigen"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onClickDeleteTag(tag)}
                  aria-label="Tag löschen"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onClickUpdateTag(tag)}
                  aria-label="Tag bearbeiten"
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