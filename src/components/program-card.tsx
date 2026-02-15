import { useState } from "react";
import { Link } from "react-router-dom";
import { GlassCard, GlassCardContent, GlassCardHeader, GlassCardTitle, GlassCardDescription } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, ExternalLink, MapPin } from "lucide-react";
import ProgramDetailDialog from "./program-detail-dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatDate } from "@/lib/formatters";
import { useIsAdmin } from "@/hooks/useIsAdmin";

export type Program = {
  id: string;
  slug: string;
  title?: string;
  name?: string;
  short_desc?: string;
  description?: string;
  category?: string;
  location?: string;
  industry?: string;
  subIndustry?: string;
  logo_url?: string | null;
  deadline?: string | null;
  application_deadline?: string | null;
  deadline_tba?: boolean;
  deadline_status?: string | null;
  created_at?: string;
  tags?: string[] | null;
  country?: string;
  tier?: string | null;
  "Link to apply"?: string | null;
};

export default function ProgramCard({
  program,
  isFavorite,
  onToggleFavorite,
}: {
  program: Program;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}) {
  const { t, lang } = useLanguage();
  const { isAdmin } = useIsAdmin();
  const [dialogOpen, setDialogOpen] = useState(false);
  const title = program.title ?? program.name ?? "Program";

  // Use application_deadline (timestamptz) as primary, fall back to old text deadline
  const isTBA = program.deadline_tba === true;
  const deadlineSource = program.application_deadline ?? null;
  const formattedDeadline = deadlineSource ? formatDate(deadlineSource, lang, 'd MMM yyyy') : '';
  const isClosed = program.deadline_status === 'closed';
  
  let deadlineText = '';
  if (isTBA) {
    deadlineText = t("common.tba");
  } else if (formattedDeadline) {
    deadlineText = formattedDeadline;
  } else if (isClosed) {
    deadlineText = t("detail.closed") || 'Closed';
  }
  const showDeadline = !!deadlineText;

  return (
    <GlassCard glassIntensity="medium" hoverLift hoverGlow className="group">
      <GlassCardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center">
              {program.logo_url ? (
                <img
                  src={program.logo_url}
                  alt={`${title} logo`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-primary font-semibold text-lg">
                  {title.charAt(0)}
                </div>
              )}
            </div>
            <div>
              <GlassCardTitle className="group-hover:text-primary">{title}</GlassCardTitle>
              {program.category && (
                <GlassCardDescription>
                  {program.category}
                </GlassCardDescription>
              )}
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleFavorite}
            className="h-8 w-8 p-0 hover:bg-primary/10"
            aria-pressed={isFavorite}
            aria-label={isFavorite ? t("common.removeFromFavorites") : t("common.addToFavorites")}
          >
            <svg
              className={`h-4 w-4 transition-colors ${
                isFavorite ? "fill-primary text-primary" : "text-muted-foreground hover:text-primary"
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
            </svg>
          </Button>
        </div>
      </GlassCardHeader>

      <GlassCardContent className="space-y-4">
        {(program.short_desc || program.description) && (
          <p className="text-muted-foreground">
            {program.short_desc ?? program.description}
          </p>
        )}

        {showDeadline && (
          <div className="space-y-2 text-sm">
            <div className="flex items-center text-muted-foreground">
              <Calendar className="h-4 w-4 me-2" />
              <span className="font-medium">{t("detail.deadline")}:</span>
              <span className="ms-1">{deadlineText}</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {program.location && (
            <Badge variant="outline" className="text-xs">
              <MapPin className="h-3 w-3 me-1" />
              {program.location}
            </Badge>
          )}
          {program.industry && <Badge variant="outline" className="text-xs">{program.industry}</Badge>}
          {program.subIndustry && <Badge variant="outline" className="text-xs">{program.subIndustry}</Badge>}
        </div>

        <div className="flex gap-2 pt-4">
          {program["Link to apply"] ? (
            <Button className="flex-1 bg-gradient-primary hover:shadow-glow transition-all duration-300" asChild>
              <a
                href={program["Link to apply"]}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("detail.apply")}
                <ExternalLink className="h-4 w-4 ms-2" />
              </a>
            </Button>
          ) : (
            <Button 
              className="flex-1 bg-gradient-primary hover:shadow-glow transition-all duration-300" 
              disabled
              title={t("programs.applicationNotAvailable")}
            >
              {t("detail.apply")}
            </Button>
          )}
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => setDialogOpen(true)}
          >
            {t("common.learnMore")}
            <ExternalLink className="h-4 w-4 ms-2" />
          </Button>
        </div>
      </GlassCardContent>

      <ProgramDetailDialog
        program={program}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />

      {/* Temporary admin debug — remove after confirming fix */}
      {isAdmin && (
        <div className="px-4 pb-2 text-[10px] text-muted-foreground/50 font-mono leading-tight">
          app_deadline: {JSON.stringify(program.application_deadline)} | deadline(old): {JSON.stringify(program.deadline)} | tba: {String(isTBA)} | status: {JSON.stringify(program.deadline_status)} | computed: {JSON.stringify(deadlineText)}
        </div>
      )}
    </GlassCard>
  );
}
