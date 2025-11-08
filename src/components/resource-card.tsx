import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bookmark, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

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
  countries?: string[];
}

interface ResourceCardProps {
  resource: Resource;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onLearnMore: () => void;
}

const ResourceCard = ({ resource, isFavorite, onToggleFavorite, onLearnMore }: ResourceCardProps) => {
  const handleExternalClick = () => {
    window.open(resource.external_url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="group relative overflow-hidden border border-border/50 bg-card/50 hover:shadow-elegant transition-all duration-300 hover:scale-[1.02]">
      <CardHeader className="pb-4">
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
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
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
      </CardHeader>
      
      <CardContent className="space-y-4">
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
            Take me to it
          </Button>
          <Button 
            onClick={onLearnMore}
            variant="outline"
            className="flex-1"
            aria-label={`Learn more about ${resource.title}`}
          >
            Learn More
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ResourceCard;