'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

type Kind = 'resources' | 'programs' | 'podcasts' | 'episodes';

interface ContentItem {
  id: string;
  title?: string;
  name?: string;
  is_public?: boolean;
  tags?: string[];
  created_at: string;
  updated_at?: string;
}

interface AdminContentTableProps {
  orgId: string;
  kind: Kind;
  title: string;
}

export default function AdminContentTable({ orgId, kind, title }: AdminContentTableProps) {
  const [rows, setRows] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        let query = supabase.from(kind).select('*');
        
        // Order by updated_at for most tables, created_at for others
        if (kind === 'podcasts' || kind === 'episodes') {
          query = query.order('created_at', { ascending: false });
        } else {
          query = query.order('updated_at', { ascending: false });
        }

        const { data, error } = await query;
        
        if (error) {
          console.error(`Error loading ${kind}:`, error);
        } else {
          setRows(data || []);
        }
      } catch (error) {
        console.error(`Error loading ${kind}:`, error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [kind, orgId]);

  const updateVisibility = async (id: string, isPublic: boolean) => {
    try {
      const { error } = await supabase
        .from(kind)
        .update({ is_public: isPublic })
        .eq('id', id);

      if (error) throw error;

      setRows((prev) =>
        prev.map((p) => (p.id === id ? { ...p, is_public: isPublic } : p))
      );
    } catch (error) {
      console.error('Error updating visibility:', error);
    }
  };

  const updateTags = async (id: string, tags: string[]) => {
    try {
      const { error } = await supabase
        .from(kind)
        .update({ tags })
        .eq('id', id);

      if (error) throw error;

      setRows((prev) =>
        prev.map((p) => (p.id === id ? { ...p, tags } : p))
      );
    } catch (error) {
      console.error('Error updating tags:', error);
    }
  };

  if (loading) {
    return (
      <div className="border rounded-2xl p-4">
        <div className="text-sm">Loading {title}…</div>
      </div>
    );
  }

  return (
    <div className="border rounded-2xl p-4">
      <h2 className="font-medium mb-3">{title}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="py-2">Title</th>
              <th className="py-2">Public</th>
              <th className="py-2">Tags</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="py-2 pr-2 truncate max-w-[260px]">
                  {r.title || r.name}
                </td>
                <td className="py-2">
                  <Checkbox
                    checked={r.is_public || false}
                    onCheckedChange={(checked) => updateVisibility(r.id, !!checked)}
                  />
                </td>
                <td className="py-2">
                  <TagEditor
                    value={r.tags || []}
                    onChange={(tags) => updateTags(r.id, tags)}
                  />
                </td>
                <td className="py-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => alert(JSON.stringify(r, null, 2))}
                  >
                    View
                  </Button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="py-4 text-center text-muted-foreground">
                  No {title.toLowerCase()} found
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