import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FilterPill } from "./filter-pill";
import { supabase } from "@/integrations/supabase/client";

interface ResourcesIndustryBarProps {
  onChange: (industry: string) => void;
}

export default function ResourcesIndustryBar({ onChange }: ResourcesIndustryBarProps) {
  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const selected = useMemo(
    () => new URLSearchParams(location.search).get("industry") || "",
    [location.search]
  );

  useEffect(() => {
    let cancel = false;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('resource-industries');
      if (!cancel && !error && data?.items) {
        setItems(data.items);
      }
      setLoading(false);
    })();
    return () => { cancel = true; };
  }, []);

  useEffect(() => {
    onChange(selected);
  }, [selected, onChange]);

  const setSelected = (value: string) => {
    const params = new URLSearchParams(location.search);
    if (value) {
      params.set("industry", value);
    } else {
      params.delete("industry");
    }
    navigate({ search: params.toString() }, { replace: false });
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2">
        <div className="text-sm text-muted-foreground">Loading industries...</div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex items-center gap-2 min-w-max pb-2">
        <FilterPill 
          label="All Industries" 
          selected={!selected} 
          onClick={() => setSelected("")} 
        />
        {items.map((label) => (
          <FilterPill
            key={label}
            label={label}
            selected={selected === label}
            onClick={() => setSelected(label === selected ? "" : label)}
          />
        ))}
      </div>
    </div>
  );
}
