import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface Program {
  id: string;
  title: string;
  short_desc: string;
  slug: string;
  category: string;
  industry: string;
  location: string;
  is_public?: boolean;
  tags?: string[];
  deadline?: string;
  start_date?: string;
  created_at: string;
  updated_at: string;
}

export default function AdminProgramsTable() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPrograms = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('programs')
          .select('*')
          .order('updated_at', { ascending: false });
        
        if (error) {
          console.error('Error loading programs:', error);
          setPrograms([]);
        } else {
          setPrograms(data || []);
        }
      } catch (error) {
        console.error('Error loading programs:', error);
        setPrograms([]);
      }
      setLoading(false);
    };

    loadPrograms();
  }, []);

  const updateVisibility = async (id: string, isPublic: boolean) => {
    try {
      const { error } = await supabase
        .from('programs')
        .update({ is_public: isPublic })
        .eq('id', id);

      if (error) throw error;

      setPrograms((prev) =>
        prev.map((program) => (program.id === id ? { ...program, is_public: isPublic } : program))
      );
    } catch (error) {
      console.error('Error updating visibility:', error);
    }
  };

  const updateTags = async (id: string, tags: string[]) => {
    try {
      const { error } = await supabase
        .from('programs')
        .update({ tags })
        .eq('id', id);

      if (error) throw error;

      setPrograms((prev) =>
        prev.map((program) => (program.id === id ? { ...program, tags } : program))
      );
    } catch (error) {
      console.error('Error updating tags:', error);
    }
  };

  if (loading) {
    return (
      <div className="border rounded-2xl p-4">
        <div className="text-sm">Loading programs…</div>
      </div>
    );
  }

  return (
    <div className="border rounded-2xl p-4">
      <h2 className="font-medium mb-3">Programs</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="py-2">Title</th>
              <th className="py-2">Category</th>
              <th className="py-2">Industry</th>
              <th className="py-2">Location</th>
              <th className="py-2">Public</th>
              <th className="py-2">Tags</th>
            </tr>
          </thead>
          <tbody>
            {programs.map((program) => (
              <tr key={program.id} className="border-t">
                <td className="py-2 pr-2 truncate max-w-[200px]">
                  <div className="font-medium">{program.title}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {program.short_desc}
                  </div>
                </td>
                <td className="py-2">
                  <Badge variant="secondary" className="text-xs">
                    {program.category}
                  </Badge>
                </td>
                <td className="py-2">
                  <span className="text-xs">{program.industry}</span>
                </td>
                <td className="py-2">
                  <span className="text-xs">{program.location}</span>
                </td>
                <td className="py-2">
                  <Checkbox
                    checked={program.is_public || false}
                    onCheckedChange={(checked) => updateVisibility(program.id, !!checked)}
                  />
                </td>
                <td className="py-2">
                  <TagEditor
                    value={program.tags || []}
                    onChange={(tags) => updateTags(program.id, tags)}
                  />
                </td>
              </tr>
            ))}
            {programs.length === 0 && (
              <tr>
                <td colSpan={6} className="py-4 text-center text-muted-foreground">
                  No programs found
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
