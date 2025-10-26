import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";

export interface Resource {
  id: string;
  title: string;
  short_desc: string;
  logo_url?: string;
  kind: string;
  external_url?: string;
  tags?: string[];
  industries?: string[];
}

interface ResourceCardProps {
  resource: Resource;
}

export default function ResourceCard({ resource }: ResourceCardProps) {
  const handleVisit = () => {
    if (resource.external_url) {
      window.open(resource.external_url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-border/60 hover:border-primary/20 flex flex-col h-full">
      <CardContent className="p-6 flex flex-col flex-1">
        <div className="flex items-start gap-4 mb-4">
          {resource.logo_url && (
            <div className="w-12 h-12 rounded-lg overflow-hidden bg-primary/5 flex items-center justify-center flex-shrink-0">
              <img
                src={resource.logo_url}
                alt={`${resource.title} logo`}
                className="w-full h-full object-contain p-1"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-foreground mb-1 group-hover:text-primary transition-colors line-clamp-1">
              {resource.title}
            </h3>
            {resource.kind && (
              <Badge variant="outline" className="text-xs">
                {resource.kind.split('-').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </Badge>
            )}
          </div>
        </div>
        
        <p className="text-sm text-muted-foreground mb-6 line-clamp-3 flex-1">
          {resource.short_desc}
        </p>

        <div className="mt-auto">
          {resource.external_url ? (
            <button
              onClick={handleVisit}
              className="w-full inline-flex items-center justify-center px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Visit Resource
              <ExternalLink className="h-4 w-4 ml-2" />
            </button>
          ) : (
            <button 
              disabled 
              className="w-full inline-flex items-center justify-center px-4 py-2 rounded-md bg-muted text-muted-foreground cursor-not-allowed"
            >
              Coming Soon
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
