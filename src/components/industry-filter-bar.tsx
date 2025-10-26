import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { FilterPill } from "./filter-pill";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export default function IndustryFilterBar({
  onChange,
  multi = true,
}: {
  onChange: (industries: string[]) => void;
  multi?: boolean;
}) {
  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const selected = useMemo(() => {
    const raw = searchParams.get("industries") || "";
    return raw.split(",").map((s) => s.trim()).filter(Boolean);
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke('resource-industries');
        
        if (!cancelled) {
          if (error) {
            console.error('Error fetching industries:', error);
            setItems([]);
          } else {
            setItems(data?.items || []);
          }
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to fetch industries:', err);
        if (!cancelled) {
          setItems([]);
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    onChange(selected);
  }, [selected, onChange]);

  const toggle = (label: string) => {
    const params = new URLSearchParams(searchParams);
    const current = (params.get("industries") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const has = current.includes(label);
    let updated: string[];
    if (multi) {
      updated = has ? current.filter((x) => x !== label) : [...current, label];
    } else {
      updated = has ? [] : [label];
    }

    if (updated.length === 0) {
      params.delete("industries");
    } else {
      params.set("industries", updated.join(","));
    }
    navigate({ search: params.toString() }, { replace: true });
  };

  const clearAll = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("industries");
    navigate({ search: params.toString() }, { replace: true });
  };

  if (loading) {
    return (
      <div className="w-full py-2">
        <div className="flex items-center gap-2">
          <div className="text-sm text-muted-foreground">Loading industries...</div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-3">
        <div className="flex-1 overflow-x-auto">
          <div className="flex items-center gap-2 pb-2">
            <FilterPill
              label="All"
              selected={selected.length === 0}
              onClick={clearAll}
            />
            {items.map((label) => (
              <FilterPill
                key={label}
                label={label}
                selected={selected.includes(label)}
                onClick={() => toggle(label)}
              />
            ))}
          </div>
        </div>
        {selected.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearAll} className="shrink-0">
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
