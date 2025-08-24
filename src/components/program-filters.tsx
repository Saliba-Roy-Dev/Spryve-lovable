import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, X } from "lucide-react";

interface FilterState {
  search: string;
  country: string;
  industry: string;
  type: string;
}

interface ProgramFiltersProps {
  onFilterChange: (filters: FilterState) => void;
}

const ProgramFilters = ({ onFilterChange }: ProgramFiltersProps) => {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    country: "",
    industry: "",
    type: ""
  });

  const countries = [
    "United States", "United Kingdom", "Germany", "France", "Canada", 
    "Australia", "Singapore", "Netherlands", "Sweden", "Lebanon"
  ];

  const industries = [
    "FinTech", "HealthTech", "EdTech", "CleanTech", "AI/ML", 
    "E-commerce", "SaaS", "Biotech", "AgriTech", "PropTech"
  ];

  const types = ["Competition", "Incubator", "Accelerator"];

  const updateFilter = (key: keyof FilterState, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    const emptyFilters = { search: "", country: "", industry: "", type: "" };
    setFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== "");

  return (
    <Card className="p-6 bg-card/50 backdrop-blur-sm border-border/50">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Filter Programs</h3>
        </div>
        {hasActiveFilters && (
          <Button variant="outline" size="sm" onClick={clearFilters}>
            <X className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search programs..."
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Country Filter */}
        <Select value={filters.country} onValueChange={(value) => updateFilter("country", value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select Country" />
          </SelectTrigger>
          <SelectContent>
            {countries.map((country) => (
              <SelectItem key={country} value={country}>
                {country}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Industry Filter */}
        <Select value={filters.industry} onValueChange={(value) => updateFilter("industry", value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select Industry" />
          </SelectTrigger>
          <SelectContent>
            {industries.map((industry) => (
              <SelectItem key={industry} value={industry}>
                {industry}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Type Filter */}
        <Select value={filters.type} onValueChange={(value) => updateFilter("type", value)}>
          <SelectTrigger>
            <SelectValue placeholder="Program Type" />
          </SelectTrigger>
          <SelectContent>
            {types.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border">
          {filters.search && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Search: {filters.search}
              <X 
                className="w-3 h-3 cursor-pointer" 
                onClick={() => updateFilter("search", "")}
              />
            </Badge>
          )}
          {filters.country && (
            <Badge variant="secondary" className="flex items-center gap-1">
              {filters.country}
              <X 
                className="w-3 h-3 cursor-pointer" 
                onClick={() => updateFilter("country", "")}
              />
            </Badge>
          )}
          {filters.industry && (
            <Badge variant="secondary" className="flex items-center gap-1">
              {filters.industry}
              <X 
                className="w-3 h-3 cursor-pointer" 
                onClick={() => updateFilter("industry", "")}
              />
            </Badge>
          )}
          {filters.type && (
            <Badge variant="secondary" className="flex items-center gap-1">
              {filters.type}
              <X 
                className="w-3 h-3 cursor-pointer" 
                onClick={() => updateFilter("type", "")}
              />
            </Badge>
          )}
        </div>
      )}
    </Card>
  );
};

export default ProgramFilters;