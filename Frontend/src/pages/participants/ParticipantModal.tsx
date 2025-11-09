import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { FormInput } from "@/components/FormInput";
import { Button } from "@/components/ui/button";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { AppParticipant } from "@/adapter/api/useParticipants";

export type ParticipantFormData = {
  name: string;
  email: string;
};

export type ParticipantModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ParticipantFormData) => void;
  initialValues: AppParticipant | null;
};

const formSchema = z.object({
  name: z.string().min(1, "Name ist erforderlich"),
  email: z.string().email("Ungültige E-Mail-Adresse"),
});

type FormValues = z.infer<typeof formSchema>;

export const ParticipantModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialValues,
}: ParticipantModalProps) => {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialValues?.name ?? "",
      email: initialValues?.email ?? "",
    },
  });

  const handleSubmit = (values: FormValues) => {
    onSubmit(values);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {initialValues ? "Teilnehmer bearbeiten" : "Teilnehmer erstellen"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <FormInput
              name="name"
              label="Name"
              placeholder="Name des Teilnehmers"
            />

            <FormInput
              name="email"
              label="E-Mail"
              type="email"
              placeholder="email@beispiel.de"
            />

            <DialogFooter>
              <Button type="submit">
                {initialValues ? "Teilnehmer bearbeiten" : "Teilnehmer erstellen"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};