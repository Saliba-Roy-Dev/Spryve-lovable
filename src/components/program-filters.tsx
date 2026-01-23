import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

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
  const { t } = useLanguage();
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

  const types = [
    { value: "Competition", label: t("programs.types.competition") },
    { value: "Incubator", label: t("programs.types.incubator") },
    { value: "Accelerator", label: t("programs.types.accelerator") }
  ];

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
          <h3 className="text-lg font-semibold">{t("programs.filterTitle")}</h3>
        </div>
        {hasActiveFilters && (
          <Button variant="outline" size="sm" onClick={clearFilters}>
            <X className="w-4 h-4 me-2" />
            {t("common.clearAll")}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute start-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t("programs.searchPlaceholder")}
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            className="ps-10"
          />
        </div>

        {/* Country Filter */}
        <Select value={filters.country} onValueChange={(value) => updateFilter("country", value)}>
          <SelectTrigger>
            <SelectValue placeholder={t("programs.selectCountry")} />
          </SelectTrigger>
          <SelectContent>
            {countries.map((country) => (
              <SelectItem key={country} value={country}>
                {t(`programs.countries.${country.toLowerCase().replace(/\s+/g, '')}`) || country}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Industry Filter */}
        <Select value={filters.industry} onValueChange={(value) => updateFilter("industry", value)}>
          <SelectTrigger>
            <SelectValue placeholder={t("programs.selectIndustry")} />
          </SelectTrigger>
          <SelectContent>
            {industries.map((industry) => (
              <SelectItem key={industry} value={industry}>
                {t(`programs.industries.${industry.toLowerCase().replace(/[\/\-]/g, '')}`) || industry}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Type Filter */}
        <Select value={filters.type} onValueChange={(value) => updateFilter("type", value)}>
          <SelectTrigger>
            <SelectValue placeholder={t("programs.programType")} />
          </SelectTrigger>
          <SelectContent>
            {types.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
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
              {t("common.search")}: {filters.search}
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
              {types.find(t => t.value === filters.type)?.label || filters.type}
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
