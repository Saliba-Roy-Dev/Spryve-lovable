import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, ArrowRight } from 'lucide-react';

interface PersonalizationCardProps {
  industry?: string;
  country?: string;
}

const PersonalizationCard: React.FC<PersonalizationCardProps> = ({ industry, country }) => {
  if (!industry && !country) {
    return null;
  }

  const programsUrl = `/programs?${new URLSearchParams({
    ...(industry && { industry }),
    ...(country && { location: country }),
  }).toString()}`;

  const resourcesUrl = `/resources?${new URLSearchParams({
    ...(industry && { industry }),
  }).toString()}`;

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Personalization</CardTitle>
        </div>
        <CardDescription>
          Your preferences for tailored recommendations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {industry && (
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              {industry}
            </Badge>
          )}
          {country && (
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              {country}
            </Badge>
          )}
        </div>
        
        <div className="flex flex-col gap-2">
          <Button 
            asChild 
            variant="outline" 
            size="sm"
            className="justify-between hover:bg-primary/5"
          >
            <Link to={programsUrl}>
              Apply to Programs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          
          {industry && (
            <Button 
              asChild 
              variant="outline" 
              size="sm"
              className="justify-between hover:bg-primary/5"
            >
              <Link to={resourcesUrl}>
                Apply to Resources
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PersonalizationCard;