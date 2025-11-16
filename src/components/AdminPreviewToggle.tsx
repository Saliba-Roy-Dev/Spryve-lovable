import { Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { useAdminPreview } from "@/contexts/AdminPreviewContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

const STORAGE_KEY = 'ignitia.adminPreviewExpanded';

export function AdminPreviewToggle() {
  const { isAdmin, checking } = useIsAdmin();
  const { previewMode, setPreviewMode } = useAdminPreview();
  const [isExpanded, setIsExpanded] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'true';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(isExpanded));
  }, [isExpanded]);

  if (checking || !isAdmin) {
    return null;
  }

  return (
    <div className="fixed top-20 right-4 z-50">
      {!isExpanded ? (
        <button
          onClick={() => setIsExpanded(true)}
          className="rounded-full border border-border/40 bg-card/95 backdrop-blur-lg shadow-lg p-2 hover:bg-accent/50 transition-all"
          aria-label="Open admin preview"
        >
          <ChevronLeft className="h-4 w-4 text-primary" />
        </button>
      ) : (
        <div className="rounded-2xl border border-border/40 bg-card/95 backdrop-blur-lg shadow-lg p-2">
          <div className="flex items-center gap-2 mb-2 px-2">
            <Eye className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-muted-foreground">Admin Preview</span>
            <button
              onClick={() => setIsExpanded(false)}
              className="ml-auto p-0.5 hover:bg-accent/50 rounded transition-all"
              aria-label="Close admin preview"
            >
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
            </button>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setPreviewMode('free_paid')}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                previewMode === 'free_paid'
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-accent/50 text-muted-foreground"
              )}
            >
              Free/Paid
            </button>
            <button
              onClick={() => setPreviewMode('paid')}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                previewMode === 'paid'
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-accent/50 text-muted-foreground"
              )}
            >
              Paid Only
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
