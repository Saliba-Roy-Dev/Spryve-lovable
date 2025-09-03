import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bookmark, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { UnifiedFavorite } from "@/lib/unified-favorites";
import { Link } from "react-router-dom";

interface FavoriteCardProps {
  favorite: UnifiedFavorite;
  onToggleFavorite: () => void;
}

const FavoriteCard = ({ favorite, onToggleFavorite }: FavoriteCardProps) => {
  const handleExternalClick = () => {
    window.open(favorite.externalUrl, '_blank', 'noopener,noreferrer');
  };

  const handleProgramClick = () => {
    if (favorite.type === 'program' && favorite.slug) {
      // Navigate to program detail page
      window.location.href = `/startup-programs/${favorite.slug}`;
    }
  };

  return (
    <Card className="group relative overflow-hidden border border-border/50 bg-card/50 hover:shadow-elegant transition-all duration-300 hover:scale-[1.02]">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded bg-background/50 p-1 flex items-center justify-center">
              {favorite.logoUrl ? (
                <img 
                  src={favorite.logoUrl} 
                  alt={`${favorite.title} logo`}
                  className="h-8 w-8 object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null}
              <div className={cn(
                "h-8 w-8 rounded bg-primary/10 flex items-center justify-center",
                favorite.logoUrl ? "hidden" : "flex"
              )}>
                <ExternalLink className="h-4 w-4 text-primary" />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-card-foreground group-hover:text-primary transition-colors">
                  {favorite.title}
                </h3>
                <Badge variant="outline" className="text-xs">
                  {favorite.type === 'resource' ? 'Resource' : 'Program'}
                </Badge>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleFavorite}
            className="h-8 w-8 p-0 hover:bg-primary/10"
            aria-label="Remove from favorites"
          >
            <Bookmark className="h-4 w-4 fill-primary text-primary" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          {favorite.shortDesc}
        </p>
        
        {favorite.type === 'resource' ? (
          <Button 
            onClick={handleExternalClick}
            className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300"
          >
            Take me to it
            <ExternalLink className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button 
            onClick={handleProgramClick}
            className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300"
          >
            Learn more
            <ExternalLink className="h-4 w-4 ml-2" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default FavoriteCard;