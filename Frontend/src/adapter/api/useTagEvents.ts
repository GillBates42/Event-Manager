import { useEffect, useState } from "react";
import { DefaultApi } from "./__generated";
import type { AppEvent } from "./useEvents";

const api = new DefaultApi();

export function useTagEvents(tagId: string | null, opts?: { withRelations?: boolean }) {
  const [data, setData] = useState<AppEvent[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!tagId) {
      setData(null);
      return;
    }

    setLoading(true);
    setError(null);

    api
      .getTagsIdEvents(tagId, opts?.withRelations ?? true)
      .then((res) => {
        if (!cancelled) setData(res.data as AppEvent[]);
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message ?? "Fehler beim Laden der Events");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tagId, opts?.withRelations]);

  return { data, loading, error };
}
