import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface Resource {
  id: string;
  title: string;
  short_desc: string;
  slug: string;
  logo_url?: string;
  kind: string;
  external_url: string;
  is_public?: boolean;
  tags?: string[];
  created_at: string;
  updated_at: string;
  tier?: 'paid' | 'free_paid';
}

export default function AdminResourcesTable() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResources = async () => {
      setLoading(true);
      try {
        const { data: resourcesData, error: resourcesError } = await supabase
          .from('resources')
          .select('*')
          .order('updated_at', { ascending: false });
        
        if (resourcesError) throw resourcesError;

        // Fetch visibility tiers for all resources
        const { data: visibilityData, error: visibilityError } = await supabase
          .from('resource_visibility')
          .select('resource_id, tier');

        if (visibilityError) console.error('Error loading visibility:', visibilityError);

        // Merge tier data with resources
        const visibilityMap = new Map(
          (visibilityData || []).map(v => [v.resource_id, v.tier])
        );

        const enrichedResources = (resourcesData || []).map(r => ({
          ...r,
          tier: (visibilityMap.get(r.id) === 'both' || visibilityMap.get(r.id) === 'free') 
            ? 'free_paid' 
            : (visibilityMap.get(r.id) as 'paid' | 'free_paid' || 'free_paid')
        }));

        setResources(enrichedResources);
      } catch (error) {
        console.error('Error loading resources:', error);
        setResources([]);
      }
      setLoading(false);
    };

    loadResources();
  }, []);

  const updateVisibility = async (id: string, isPublic: boolean) => {
    try {
      const { error } = await supabase
        .from('resources')
        .update({ is_public: isPublic })
        .eq('id', id);

      if (error) throw error;

      setResources((prev) =>
        prev.map((resource) => (resource.id === id ? { ...resource, is_public: isPublic } : resource))
      );
    } catch (error) {
      console.error('Error updating visibility:', error);
    }
  };

  const updateTags = async (id: string, tags: string[]) => {
    try {
      const { error } = await supabase
        .from('resources')
        .update({ tags })
        .eq('id', id);

      if (error) throw error;

      setResources((prev) =>
        prev.map((resource) => (resource.id === id ? { ...resource, tags } : resource))
      );
    } catch (error) {
      console.error('Error updating tags:', error);
    }
  };

  const updateTier = async (id: string, tier: 'paid' | 'free_paid') => {
    try {
      const { error } = await supabase.rpc('set_resource_tier', {
        p_resource_id: id,
        p_tier: tier
      });

      if (error) throw error;

      setResources((prev) =>
        prev.map((resource) => (resource.id === id ? { ...resource, tier } : resource))
      );
    } catch (error) {
      console.error('Error updating tier:', error);
    }
  };

  if (loading) {
    return (
      <div className="border rounded-2xl p-4">
        <div className="text-sm">Loading resources…</div>
      </div>
    );
  }

  return (
    <div className="border rounded-2xl p-4">
      <h2 className="font-medium mb-3">Resources</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="py-2">Title</th>
              <th className="py-2">Type</th>
              <th className="py-2">Public</th>
              <th className="py-2">Tier</th>
              <th className="py-2">Tags</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {resources.map((resource) => (
              <tr key={resource.id} className="border-t">
                <td className="py-2 pr-2 truncate max-w-[200px]">
                  <div className="font-medium">{resource.title}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {resource.short_desc}
                  </div>
                </td>
                <td className="py-2">
                  <Badge variant="secondary" className="text-xs">
                    {resource.kind}
                  </Badge>
                </td>
                <td className="py-2">
                  <Checkbox
                    checked={resource.is_public || false}
                    onCheckedChange={(checked) => updateVisibility(resource.id, !!checked)}
                  />
                </td>
                <td className="py-2">
                  <TierSelector
                    value={resource.tier || 'free_paid'}
                    onChange={(tier) => updateTier(resource.id, tier)}
                  />
                </td>
                <td className="py-2">
                  <TagEditor
                    value={resource.tags || []}
                    onChange={(tags) => updateTags(resource.id, tags)}
                  />
                </td>
                <td className="py-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(resource.external_url, '_blank')}
                    className="text-xs"
                  >
                    View
                  </Button>
                </td>
              </tr>
            ))}
            {resources.length === 0 && (
              <tr>
                <td colSpan={6} className="py-4 text-center text-muted-foreground">
                  No resources found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface TagEditorProps {
  value: string[];
  onChange: (tags: string[]) => void;
}

function TagEditor({ value, onChange }: TagEditorProps) {
  const [tags, setTags] = useState<string[]>(value || []);
  const [inputValue, setInputValue] = useState('');

  const addTag = () => {
    const newTag = inputValue.trim();
    if (newTag && !tags.includes(newTag)) {
      const newTags = [...tags, newTag];
      setTags(newTags);
      onChange(newTags);
      setInputValue('');
    }
  };

  const removeTag = (index: number) => {
    const newTags = tags.filter((_, i) => i !== index);
    setTags(newTags);
    onChange(newTags);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <div className="flex flex-wrap gap-2 items-center">
      {tags.map((tag, index) => (
        <Badge key={index} variant="secondary" className="text-xs">
          {tag}
          <Button
            variant="ghost"
            size="sm"
            className="ml-1 h-3 w-3 p-0"
            onClick={() => removeTag(index)}
          >
            <X className="h-2 w-2" />
          </Button>
        </Badge>
      ))}
      <Input
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={addTag}
        placeholder="add tag"
        className="h-6 text-xs border-dashed min-w-[80px] max-w-[120px]"
      />
    </div>
  );
}

interface TierSelectorProps {
  value: 'paid' | 'free_paid';
  onChange: (tier: 'paid' | 'free_paid') => void;
}

function TierSelector({ value, onChange }: TierSelectorProps) {
  const tiers: Array<{ value: 'paid' | 'free_paid'; label: string }> = [
    { value: 'free_paid', label: 'Free/Paid' },
    { value: 'paid', label: 'Paid' },
  ];

  return (
    <div className="flex gap-1">
      {tiers.map((tier) => (
        <button
          key={tier.value}
          onClick={() => onChange(tier.value)}
          className={`px-2 py-1 text-xs rounded transition-all ${
            value === tier.value
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          {tier.label}
        </button>
      ))}
    </div>
  );
}