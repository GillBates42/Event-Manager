import { BaseLayout } from "@/components/BaseLayout";
import { useCallback, useState } from "react";
import { TagTable } from "@/pages/tags/TagTable";
import { TagModal, type TagFormData } from "@/pages/tags/TagModal";
import { Button } from "@/components/ui/button";
import {
  type AppTag,
  useTags,
  useCreateTag,
  useDeleteTag,
  useUpdateTag,
} from "@/adapter/api/useTags";
import { TagEventsModal } from "@/pages/tags/TagEventsModal";

export const TagsPage = () => {
  const [dialogIsOpen, setDialogIsOpen] = useState(false);
  const [tagToBeUpdated, setTagToBeUpdated] = useState<AppTag | null>(null);
  const [selectedTag, setSelectedTag] = useState<AppTag | null>(null);
  const [showEvents, setShowEvents] = useState(false);

  const { data, isLoading } = useTags();
  const { mutate: createTag } = useCreateTag();
  const { mutate: deleteTag } = useDeleteTag();
  const { mutate: updateTag } = useUpdateTag();

  const onCreateTag = async (data: TagFormData) => {
    createTag(data);
    setDialogIsOpen(false);
  };

  const onUpdateTag = async (data: TagFormData) => {
    if (!tagToBeUpdated) return;
    updateTag({ id: tagToBeUpdated.id, ...data });
    setDialogIsOpen(false);
    setTagToBeUpdated(null);
  };

  const onClickUpdateTag = useCallback(async (tag: AppTag) => {
    setTagToBeUpdated(tag);
    setDialogIsOpen(true);
  }, []);

  const onClickShowEvents = useCallback((tag: AppTag) => {
    setSelectedTag(tag);
    setShowEvents(true);
  }, []);

  return (
    <BaseLayout>
      <h1 className="text-2xl font-bold mb-4">Tags</h1>
      {dialogIsOpen && (
        <TagModal
          initialValues={tagToBeUpdated}
          isOpen={dialogIsOpen}
          onClose={() => setDialogIsOpen(false)}
          onSubmit={tagToBeUpdated ? onUpdateTag : onCreateTag}
        />
      )}
      <Button onClick={() => setDialogIsOpen(true)}>Neuer Tag erstellen</Button>
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <TagTable
          data={data ?? []}
          onClickDeleteTag={(tag) => deleteTag(tag.id)}
          onClickUpdateTag={onClickUpdateTag}
          onClickShowEvents={onClickShowEvents}
        />
      )}
      <TagEventsModal
        tag={selectedTag}
        open={showEvents}
        onOpenChange={(open) => setShowEvents(open)}
      />
    </BaseLayout>
  );
};