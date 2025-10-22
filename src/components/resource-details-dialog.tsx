import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, X } from "lucide-react";
import { Resource } from "./resource-card";

interface ResourceDetailsDialogProps {
  resource: Resource & { description?: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ResourceDetailsDialog({
  resource,
  open,
  onOpenChange,
}: ResourceDetailsDialogProps) {
  const handleTakeMeToIt = () => {
    if (resource.external_url) {
      window.open(resource.external_url, '_blank', 'noopener,noreferrer');
    }
  };

  const fullDescription = resource.description || resource.short_desc;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-[92vw] max-h-[80vh] flex flex-col">
        <button
          onClick={() => onOpenChange(false)}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 rounded-full bg-black/20 backdrop-blur-sm p-2 text-muted-foreground hover:text-foreground hover:bg-accent hover:rotate-90 hover:scale-110 active:scale-90 transition-all duration-300 shadow-md hover:shadow-glow group"
        >
          <X size={18} strokeWidth={2.2} className="group-hover:drop-shadow-[0_0_6px_hsl(var(--primary)/0.5)]" />
        </button>
        <DialogHeader>
          <div className="flex items-start gap-4 mb-2">
            {resource.logo_url && (
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center flex-shrink-0">
                <img
                  src={resource.logo_url}
                  alt={`${resource.title} logo`}
                  className="w-full h-full object-contain p-2"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}
            <div className="flex-1">
              <DialogTitle className="text-2xl font-semibold">{resource.title}</DialogTitle>
              {resource.kind && (
                <div className="mt-2">
                  <Badge variant="outline" className="text-xs">
                    {resource.kind.split('-').map(word => 
                      word.charAt(0).toUpperCase() + word.slice(1)
                    ).join(' ')}
                  </Badge>
                </div>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 space-y-4">
          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold mb-3">About This Resource</h3>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {fullDescription}
            </p>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="pt-4 border-t border-border/60 mt-4">
          {resource.external_url ? (
            <Button
              className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300"
              onClick={handleTakeMeToIt}
              aria-label={`Visit ${resource.title} website`}
            >
              Take me to it
              <ExternalLink className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <div className="text-center">
              <Button
                className="w-full"
                disabled
                aria-label="Link coming soon"
              >
                Link Coming Soon
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                External link will be available soon
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
