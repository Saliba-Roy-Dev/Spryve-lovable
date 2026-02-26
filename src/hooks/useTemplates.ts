import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface Template {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  tags: string[];
  is_paid: boolean;
  file_path: string;
  file_name: string | null;
  file_type: string | null;
  thumbnail_path: string | null;
  preview_url: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export function useTemplates() {
  const { user, loading: authLoading } = useAuth();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTemplates = useCallback(async () => {
    if (authLoading) return;
    if (!user) {
      setTemplates([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const { data, error: fetchErr } = await (supabase
        .from("templates" as any)
        .select("*")
        .order("created_at", { ascending: false }) as any);

      if (fetchErr) throw fetchErr;
      setTemplates((data || []) as Template[]);
    } catch (err: any) {
      console.error("[useTemplates] fetch error:", err);
      setError(err.message || "Failed to load templates");
    } finally {
      setIsLoading(false);
    }
  }, [user, authLoading]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  return { templates, isLoading, error, isEmpty: !isLoading && !error && templates.length === 0, refetch: fetchTemplates };
}

export function getThumbnailUrl(path: string | null): string | null {
  if (!path) return null;
  const { data } = supabase.storage.from("templates-thumbnails").getPublicUrl(path);
  return data?.publicUrl || null;
}

export async function downloadTemplate(templateId: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke("template-download", {
    body: { templateId },
  });
  if (error) throw new Error(error.message || "Download failed");
  if (data?.error) throw new Error(data.error);
  return data.signedUrl;
}
