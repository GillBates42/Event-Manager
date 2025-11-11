import { BaseLayout } from "@/components/BaseLayout";
import { useCallback, useState } from "react";
import { ParticipantTable } from "@/pages/participants/ParticipantTable";
import { ParticipantModal, type ParticipantFormData } from "@/pages/participants/ParticipantModal";
import { ParticipantDetailModal } from "@/pages/participants/ParticipantDetailModal";
import { Button } from "@/components/ui/button";
import {
  type AppParticipant,
  useParticipants,
  useCreateParticipant,
  useDeleteParticipant,
  useUpdateParticipant,
} from "@/adapter/api/useParticipants";

export const ParticipantsPage = () => {
  const [dialogIsOpen, setDialogIsOpen] = useState(false);
  const [participantToBeUpdated, setParticipantToBeUpdated] = useState<AppParticipant | null>(null);
  const [detailParticipant, setDetailParticipant] = useState<AppParticipant | null>(null);

  const { data, isLoading } = useParticipants();
  const { mutate: createParticipant } = useCreateParticipant();
  const { mutate: deleteParticipant } = useDeleteParticipant();
  const { mutate: updateParticipant } = useUpdateParticipant();

  const onCreateParticipant = async (data: ParticipantFormData) => {
    createParticipant(data);
    setDialogIsOpen(false);
  };

  const onUpdateParticipant = async (data: ParticipantFormData) => {
    if (!participantToBeUpdated) return;
    updateParticipant({ id: participantToBeUpdated.id, ...data });
    setDialogIsOpen(false);
    setParticipantToBeUpdated(null);
  };

  const onClickUpdateParticipant = useCallback(async (participant: AppParticipant) => {
    setParticipantToBeUpdated(participant);
    setDialogIsOpen(true);
  }, []);

  const onClickShowDetails = useCallback((participant: AppParticipant) => {
    setDetailParticipant(participant);
  }, []);

  return (
    <BaseLayout>
      <h1 className="text-2xl font-bold mb-4">Teilnehmer</h1>
      {dialogIsOpen && (
        <ParticipantModal
          initialValues={participantToBeUpdated}
          isOpen={dialogIsOpen}
          onClose={() => setDialogIsOpen(false)}
          onSubmit={participantToBeUpdated ? onUpdateParticipant : onCreateParticipant}
        />
      )}
      {detailParticipant && (
        <ParticipantDetailModal
          participant={detailParticipant}
          open={!!detailParticipant}
          onOpenChange={(open: boolean) => !open && setDetailParticipant(null)}
        />
      )}
      <Button onClick={() => setDialogIsOpen(true)}>Neuer Teilnehmer</Button>
      {isLoading ? (
        <div>Lädt...</div>
      ) : (
        <ParticipantTable
          data={data ?? []}
          onClickDeleteParticipant={(p) => deleteParticipant(p.id)}
          onClickUpdateParticipant={onClickUpdateParticipant}
          onClickShowDetails={onClickShowDetails}
        />
      )}
    </BaseLayout>
  );
};