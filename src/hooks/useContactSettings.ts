import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ContactSetting = {
  id: string;
  key: string;
  value: string;
  label: string;
  category: string;
  updated_at: string;
  updated_by: string | null;
};

export const useContactSettings = () => {
  return useQuery({
    queryKey: ["contact-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_settings")
        .select("*")
        .order("category", { ascending: true })
        .order("key", { ascending: true });

      if (error) throw error;
      return data as ContactSetting[];
    },
  });
};

export const useContactSetting = (key: string) => {
  return useQuery({
    queryKey: ["contact-setting", key],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_settings")
        .select("*")
        .eq("key", key)
        .single();

      if (error) throw error;
      return data as ContactSetting;
    },
  });
};
