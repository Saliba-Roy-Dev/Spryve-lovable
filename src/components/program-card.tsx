import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, ExternalLink, Clock, Award, Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Program {
  id: string;
  name: string;
  description: string;
  type: "Competition" | "Incubator" | "Accelerator";
  country: string;
  industry: string[];
  deadline: string;
  duration: string;
  funding: string;
  website: string;
  participants: number;
  logo?: string;
}

interface ProgramCardProps {
  program: Program;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

const ProgramCard = ({ program, isFavorite = false, onToggleFavorite }: ProgramCardProps) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case "Competition":
        return "bg-primary/10 text-primary border-primary/20";
      case "Incubator":
        return "bg-accent/10 text-accent-foreground border-accent/20";
      case "Accelerator":
        return "bg-primary-glow/10 text-primary border-primary-glow/20";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  return (
    <Card className="group hover:shadow-elegant transition-all duration-300 border-border/50 bg-card/80 backdrop-blur-sm hover:bg-card/90">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge className={getTypeColor(program.type)}>
                {program.type}
              </Badge>
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="w-3 h-3 mr-1" />
                {program.country}
              </div>
            </div>
            <CardTitle className="text-xl group-hover:text-primary transition-colors">
              {program.name}
            </CardTitle>
          </div>
          <div className="flex items-start gap-2">
            {onToggleFavorite && (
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
            )}
            {program.logo && (
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-primary" />
              </div>
            )}
          </div>
        </div>
        <CardDescription className="text-base leading-relaxed">
          {program.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Industries */}
        <div className="flex flex-wrap gap-1">
          {program.industry.slice(0, 3).map((ind, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {ind}
            </Badge>
          ))}
          {program.industry.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{program.industry.length - 3} more
            </Badge>
          )}
        </div>

        {/* Key Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Deadline:</span>
            <span className="font-medium">{program.deadline}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Duration:</span>
            <span className="font-medium">{program.duration}</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Funding:</span>
            <span className="font-medium text-primary">{program.funding}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Participants:</span>
            <span className="font-medium">{program.participants}+</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-4">
        <Button 
          className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300" 
          onClick={() => window.open(program.website, '_blank')}
        >
          Learn More
          <ExternalLink className="w-4 h-4 ml-2" />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProgramCard;