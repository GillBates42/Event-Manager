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
import type { AppTag } from "@/adapter/api/useTags";

export type TagFormData = {
  name: string;
  color: string;
};

export type TagModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TagFormData) => void;
  initialValues: AppTag | null;
};

const formSchema = z.object({
  name: z.string().min(1, "Name ist erforderlich"),
  color: z.string().min(1, "Farbe ist erforderlich"),
});

type FormValues = z.infer<typeof formSchema>;

export const TagModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialValues,
}: TagModalProps) => {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialValues?.name ?? "",
      color: initialValues?.color ?? "#3b82f6", // Standard blau
    },
  });

  const handleSubmit = (values: FormValues) => {
    onSubmit(values);
  };

  const currentColor = form.watch("color");

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {initialValues ? "Tag bearbeiten" : "Tag erstellen"}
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
              placeholder="Tag Name eingeben"
            />

            <div className="space-y-2">
              <FormInput
                name="color"
                label="Farbe"
                type="color"
                className="h-12 w-full"
              />
              <div className="flex items-center gap-4">
                <div
                  className="w-8 h-8 rounded-full border"
                  style={{ backgroundColor: currentColor }}
                />
                <span className="text-sm text-muted-foreground">
                  {currentColor}
                </span>
              </div>
            </div>

            <DialogFooter>
              <Button type="submit">
                {initialValues ? "Tag bearbeiten" : "Tag erstellen"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};