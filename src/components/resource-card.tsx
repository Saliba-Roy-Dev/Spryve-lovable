import { Button } from "@/components/ui/button";
import { GlassCard, GlassCardContent, GlassCardHeader } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Bookmark, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

export interface Resource {
  id: string;
  slug: string;
  title: string;
  short_desc: string;
  logo_url?: string;
  kind: string;
  external_url: string;
  description?: string;
  industry?: string;
  industries?: string[];
}

interface ResourceCardProps {
  resource: Resource;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onLearnMore: () => void;
}

const ResourceCard = ({ resource, isFavorite, onToggleFavorite, onLearnMore }: ResourceCardProps) => {
  const { t } = useLanguage();

  const handleExternalClick = () => {
    window.open(resource.external_url, '_blank', 'noopener,noreferrer');
  };

  return (
    <GlassCard glassIntensity="medium" hoverLift hoverGlow className="group relative overflow-hidden">
      <GlassCardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded bg-background/50 p-1 flex items-center justify-center">
              {resource.logo_url ? (
                <img 
                  src={resource.logo_url} 
                  alt={`${resource.title} logo`}
                  className="h-8 w-8 object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null}
              <div className={cn(
                "h-8 w-8 rounded bg-primary/10 flex items-center justify-center",
                resource.logo_url ? "hidden" : "flex"
              )}>
                <ExternalLink className="h-4 w-4 text-primary" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-card-foreground group-hover:text-primary transition-colors">
                {resource.title}
              </h3>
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
            <Bookmark 
              className={cn(
                "h-4 w-4 transition-colors",
                isFavorite 
                  ? "fill-primary text-primary" 
                  : "text-muted-foreground hover:text-primary"
              )} 
            />
          </Button>
        </div>
      </GlassCardHeader>
      
      <GlassCardContent className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          {resource.short_desc}
        </p>
        
        {resource.industry && (
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-xs">
              {resource.industry}
            </Badge>
          </div>
        )}
        
        <div className="flex flex-col sm:flex-row gap-2">
          <Button 
            onClick={handleExternalClick}
            className="flex-1 bg-gradient-primary hover:shadow-glow transition-all duration-300"
          >
            {t("resources.takeMeToIt")}
          </Button>
          <Button 
            onClick={onLearnMore}
            variant="outline"
            className="flex-1"
            aria-label={`${t("common.learnMore")} ${resource.title}`}
          >
            {t("common.learnMore")}
          </Button>
        </div>
      </GlassCardContent>
    </GlassCard>
  );
};

export default ResourceCard;
