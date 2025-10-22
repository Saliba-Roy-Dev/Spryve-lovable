import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, ExternalLink, X } from "lucide-react";
import { Program } from "./program-card";

interface ProgramDetailDialogProps {
  program: Program;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ProgramDetailDialog({
  program,
  open,
  onOpenChange,
}: ProgramDetailDialogProps) {
  const title = program.title ?? program.name ?? "Program";
  const deadlineText = program.deadline
    ? new Date(program.deadline).toLocaleDateString()
    : "TBA";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <button
          onClick={() => onOpenChange(false)}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 rounded-full bg-black/20 backdrop-blur-sm p-2 text-muted-foreground hover:text-foreground hover:bg-accent hover:rotate-90 hover:scale-110 active:scale-90 transition-all duration-300 shadow-md hover:shadow-glow group"
        >
          <X size={18} strokeWidth={2.2} className="group-hover:drop-shadow-[0_0_6px_hsl(var(--primary)/0.5)]" />
        </button>
        <DialogHeader>
          <div className="flex items-start gap-4 mb-4">
            {program.logo_url && (
              <div className="w-20 h-20 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center flex-shrink-0">
                <img
                  src={program.logo_url}
                  alt={`${title} logo`}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex-1">
              <DialogTitle className="text-2xl mb-2">{title}</DialogTitle>
              {program.category && (
                <DialogDescription className="text-base">
                  {program.category}
                </DialogDescription>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Key Info */}
          <div className="space-y-3">
            <div className="flex items-center text-muted-foreground">
              <Calendar className="h-5 w-5 mr-3" />
              <span className="font-medium">Deadline:</span>
              <span className="ml-2">{deadlineText}</span>
            </div>
            {program.location && (
              <div className="flex items-center text-muted-foreground">
                <MapPin className="h-5 w-5 mr-3" />
                <span className="font-medium">Location:</span>
                <span className="ml-2">{program.location}</span>
              </div>
            )}
          </div>

          {/* Tags */}
          {(program.industry || program.subIndustry) && (
            <div className="flex flex-wrap gap-2">
              {program.industry && (
                <Badge variant="outline">{program.industry}</Badge>
              )}
              {program.subIndustry && (
                <Badge variant="outline">{program.subIndustry}</Badge>
              )}
            </div>
          )}

          {/* Description */}
          {program.description && (
            <div>
              <h3 className="text-lg font-semibold mb-3">About This Program</h3>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {program.description}
              </p>
            </div>
          )}

          {!program.description && program.short_desc && (
            <div>
              <h3 className="text-lg font-semibold mb-3">About This Program</h3>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {program.short_desc}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            {program["Link to apply"] ? (
              <Button
                className="flex-1 bg-gradient-primary hover:shadow-glow transition-all duration-300"
                asChild
              >
                <a
                  href={program["Link to apply"]}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Apply Now
                  <ExternalLink className="h-4 w-4 ml-2" />
                </a>
              </Button>
            ) : (
              <Button
                className="flex-1 bg-gradient-primary hover:shadow-glow transition-all duration-300"
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
