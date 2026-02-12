import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, Plus, Edit, Trash2, FileText, ExternalLink, Eye, Copy, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format, formatDistanceToNow } from "date-fns";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { ImageUpload } from "@/components/ui/image-upload";
import { Badge } from "@/components/ui/badge";
import DOMPurify from "dompurify";

// Predefined categories for newsletters
const NEWSLETTER_CATEGORIES = [
  "Updates",
  "Features",
  "Announcements",
  "Resources",
  "Tips & Tricks",
  "Community",
  "Events",
  "Product",
  "Industry News"
];

interface NewsletterIssue {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  header_image_url: string | null;
  content: string;
  external_url: string | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  categories: string[] | null;
}

const AdminNewsletterIssues = () => {
  const navigate = useNavigate();
  const { isAdmin, checking } = useIsAdmin();
  const [issues, setIssues] = useState<NewsletterIssue[]>([]);
  const [filteredIssues, setFilteredIssues] = useState<NewsletterIssue[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState<NewsletterIssue | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  // Form state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [slug, setSlug] = useState("");
  const [headerImageUrl, setHeaderImageUrl] = useState("");
  const [content, setContent] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [publishedAt, setPublishedAt] = useState("");
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    if (!checking && !isAdmin) {
      navigate('/');
      toast.error("Access denied");
    }
  }, [isAdmin, checking, navigate]);

  useEffect(() => {
    fetchIssues();
  }, []);

  useEffect(() => {
    // Filter by search and category
    let filtered = issues;
    
    if (searchQuery.trim() !== "") {
      filtered = filtered.filter(issue =>
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.slug.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (selectedCategoryFilter) {
      filtered = filtered.filter(issue =>
        issue.categories?.includes(selectedCategoryFilter)
      );
    }
    
    setFilteredIssues(filtered);
  }, [searchQuery, issues, selectedCategoryFilter]);

  // Auto-save draft to localStorage
  useEffect(() => {
    if (!isDialogOpen) return;

    const draftKey = editingIssue ? `newsletter-draft-${editingIssue.id}` : 'newsletter-draft-new';
    
    const autoSaveInterval = setInterval(() => {
      const draft = {
        title,
        subtitle,
        slug,
        headerImageUrl,
        content,
        externalUrl,
        isPublished,
        publishedAt,
        categories,
        timestamp: new Date().toISOString()
      };
      
      localStorage.setItem(draftKey, JSON.stringify(draft));
      setLastSaved(new Date());
    }, 30000); // Auto-save every 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [isDialogOpen, editingIssue, title, subtitle, slug, headerImageUrl, content, externalUrl, isPublished, publishedAt, categories]);

  // Load draft from localStorage when opening dialog
  useEffect(() => {
    if (!isDialogOpen || editingIssue) return;

    const draftKey = 'newsletter-draft-new';
    const savedDraft = localStorage.getItem(draftKey);
    
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        const shouldRestore = confirm('A draft was found. Would you like to restore it?');
        
        if (shouldRestore) {
          setTitle(draft.title || "");
          setSubtitle(draft.subtitle || "");
          setSlug(draft.slug || "");
          setHeaderImageUrl(draft.headerImageUrl || "");
          setContent(draft.content || "");
          setExternalUrl(draft.externalUrl || "");
          setIsPublished(draft.isPublished || false);
          setPublishedAt(draft.publishedAt || new Date().toISOString().slice(0, 16));
          setCategories(draft.categories || []);
          setLastSaved(new Date(draft.timestamp));
          toast.success('Draft restored');
        }
      } catch (error) {
        console.error('Error restoring draft:', error);
      }
    }
  }, [isDialogOpen, editingIssue]);

  const fetchIssues = async () => {
    try {
      const { data, error } = await supabase
        .from('newsletter_issues')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setIssues(data || []);
      setFilteredIssues(data || []);
    } catch (error) {
      console.error('Error fetching newsletter issues:', error);
      toast.error("Failed to load newsletter issues");
    } finally {
      setIsLoading(false);
    }
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (!editingIssue) {
      setSlug(generateSlug(newTitle));
    }
  };

  const openCreateDialog = () => {
    setEditingIssue(null);
    setTitle("");
    setSubtitle("");
    setSlug("");
    setHeaderImageUrl("");
    setContent("");
    setExternalUrl("");
    setIsPublished(false);
    setPublishedAt(new Date().toISOString().slice(0, 16));
    setCategories([]);
    setLastSaved(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (issue: NewsletterIssue) => {
    setEditingIssue(issue);
    setTitle(issue.title);
    setSubtitle(issue.subtitle);
    setSlug(issue.slug);
    setHeaderImageUrl(issue.header_image_url || "");
    setContent(issue.content);
    setExternalUrl(issue.external_url || "");
    setIsPublished(issue.is_published);
    setPublishedAt(issue.published_at ? new Date(issue.published_at).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16));
    setCategories(issue.categories || []);
    setLastSaved(null);
    setIsDialogOpen(true);
  };

  const handleDuplicate = async (issue: NewsletterIssue) => {
    try {
      const newSlug = `${issue.slug}-copy-${Date.now()}`;
      const duplicatedIssue = {
        title: `${issue.title} (Copy)`,
        subtitle: issue.subtitle,
        slug: newSlug,
        header_image_url: issue.header_image_url,
        content: DOMPurify.sanitize(issue.content, {
          ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'br', 'blockquote', 'code', 'pre', 'img', 'div', 'span'],
          ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'class', 'style'],
        }),
        external_url: issue.external_url,
        is_published: false, // Always create as draft
        published_at: null,
        categories: issue.categories || []
      };

      const { error } = await supabase
        .from('newsletter_issues')
        .insert(duplicatedIssue);

      if (error) throw error;
      
      toast.success("Newsletter duplicated successfully");
      fetchIssues();
    } catch (error: any) {
      console.error('Error duplicating newsletter:', error);
      toast.error(error.message || "Failed to duplicate newsletter");
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !subtitle.trim() || !slug.trim() || !content.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSaving(true);

    try {
      // Sanitize HTML content before storing to prevent stored XSS (defense-in-depth)
      const sanitizedContent = DOMPurify.sanitize(content.trim(), {
        ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'br', 'blockquote', 'code', 'pre', 'img', 'div', 'span'],
        ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'class', 'style'],
      });

      const issueData = {
        title: title.trim(),
        subtitle: subtitle.trim(),
        slug: slug.trim(),
        header_image_url: headerImageUrl.trim() || null,
        content: sanitizedContent,
        external_url: externalUrl.trim() || null,
        is_published: isPublished,
        published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
        categories: categories.length > 0 ? categories : null,
      };

      if (editingIssue) {
        const { error } = await supabase
          .from('newsletter_issues')
          .update(issueData)
          .eq('id', editingIssue.id);

        if (error) throw error;
        toast.success("Newsletter issue updated successfully");
      } else {
        const { error } = await supabase
          .from('newsletter_issues')
          .insert(issueData);

        if (error) throw error;
        toast.success("Newsletter issue created successfully");
      }

      // Clear draft from localStorage
      const draftKey = editingIssue ? `newsletter-draft-${editingIssue.id}` : 'newsletter-draft-new';
      localStorage.removeItem(draftKey);

      setIsDialogOpen(false);
      fetchIssues();
    } catch (error: any) {
      console.error('Error saving newsletter issue:', error);
      if (error.code === '23505') {
        toast.error("A newsletter with this slug already exists");
      } else {
        toast.error(error.message || "Failed to save newsletter issue");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this newsletter issue?")) {
      return;
    }

    try {
      const { error } = await supabase
        .from('newsletter_issues')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success("Newsletter issue deleted successfully");
      fetchIssues();
    } catch (error: any) {
      console.error('Error deleting newsletter issue:', error);
      toast.error(error.message || "Failed to delete newsletter issue");
    }
  };

  const handleImageUpload = async (file: File) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from('newsletter-headers')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('newsletter-headers')
        .getPublicUrl(filePath);

      setHeaderImageUrl(publicUrl);
      toast.success("Image uploaded successfully");
    } catch (error: any) {
      console.error('Error uploading image:', error);
      toast.error(error.message || "Failed to upload image");
    }
  };

  if (checking || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen relative">
      <Navigation />
      
      <div className="container mx-auto px-4 pt-32 pb-20">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
                Newsletter Issues
              </h1>
              <p className="text-muted-foreground">
                Manage newsletter content and publications
              </p>
            </div>
            <Button onClick={openCreateDialog} className="bg-gradient-primary hover:shadow-glow">
              <Plus className="h-4 w-4 mr-2" />
              Create Issue
            </Button>
          </div>

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search newsletter issues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCategoryFilter === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategoryFilter(null)}
            >
              All
            </Button>
            {NEWSLETTER_CATEGORIES.map((category) => (
              <Button
                key={category}
                variant={selectedCategoryFilter === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategoryFilter(category)}
              >
                {category}
              </Button>
            ))}
          </div>

          {/* Issues Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Issues ({filteredIssues.length})</CardTitle>
              <CardDescription>
                {searchQuery ? `Showing ${filteredIssues.length} of ${issues.length} issues` : `All newsletter issues`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading issues...</div>
              ) : filteredIssues.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {searchQuery ? "No issues found matching your search" : "No newsletter issues yet"}
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Categories</TableHead>
                        <TableHead>Slug</TableHead>
                        <TableHead>Published At</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredIssues.map((issue) => (
                        <TableRow key={issue.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {issue.title}
                              {issue.external_url && (
                                <ExternalLink className="h-3 w-3 text-muted-foreground" />
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {issue.categories?.map((cat) => (
                                <Badge key={cat} variant="secondary" className="text-xs">
                                  {cat}
                                </Badge>
                              ))}
                              {(!issue.categories || issue.categories.length === 0) && (
                                <span className="text-xs text-muted-foreground">-</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{issue.slug}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {issue.published_at ? format(new Date(issue.published_at), 'PPp') : '-'}
                          </TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              issue.is_published 
                                ? 'bg-green-500/10 text-green-500' 
                                : 'bg-yellow-500/10 text-yellow-500'
                            }`}>
                              {issue.is_published ? 'Published' : 'Draft'}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingIssue(issue);
                                  setTitle(issue.title);
                                  setSubtitle(issue.subtitle);
                                  setSlug(issue.slug);
                                  setHeaderImageUrl(issue.header_image_url || "");
                                  setContent(issue.content);
                                  setExternalUrl(issue.external_url || "");
                                  setIsPublished(issue.is_published);
                                  setPublishedAt(issue.published_at ? new Date(issue.published_at).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16));
                                  setCategories(issue.categories || []);
                                  setIsPreviewOpen(true);
                                }}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openEditDialog(issue)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDuplicate(issue)}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(issue.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingIssue ? 'Edit Newsletter Issue' : 'Create Newsletter Issue'}</DialogTitle>
            <DialogDescription>
              {editingIssue ? 'Update the newsletter issue details' : 'Create a new newsletter issue'}
            </DialogDescription>
          </DialogHeader>
          
          {lastSaved && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
              <Clock className="h-3 w-3" />
              <span>Last saved {formatDistanceToNow(lastSaved, { addSuffix: true })}</span>
            </div>
          )}
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="Newsletter title..."
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subtitle">Subtitle *</Label>
              <Input
                id="subtitle"
                placeholder="Short description/teaser..."
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                placeholder="newsletter-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                URL: /newsletter/{slug || 'newsletter-slug'}
              </p>
            </div>

            <div className="space-y-2">
              <Label>Header Image</Label>
              <ImageUpload
                id="headerImage"
                label=""
                value={headerImageUrl}
                onChange={setHeaderImageUrl}
                bucket="newsletter-headers"
              />
              <p className="text-xs text-muted-foreground">
                Upload a header image or paste an image URL
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content * (HTML/Markdown)</Label>
              <Textarea
                id="content"
                placeholder="Full newsletter content..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={12}
                className="font-mono text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="externalUrl">External URL (optional)</Label>
              <Input
                id="externalUrl"
                placeholder="https://..."
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                If set, "Read newsletter" button will open this URL in a new tab
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="publishedAt">Published At</Label>
              <Input
                id="publishedAt"
                type="datetime-local"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Categories (Optional)</Label>
              <div className="flex flex-wrap gap-2">
                {NEWSLETTER_CATEGORIES.map((category) => (
                  <Badge
                    key={category}
                    variant={categories.includes(category) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => {
                      if (categories.includes(category)) {
                        setCategories(categories.filter(c => c !== category));
                      } else {
                        setCategories([...categories, category]);
                      }
                    }}
                  >
                    {category}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Click categories to select/deselect
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isPublished"
                checked={isPublished}
                onCheckedChange={setIsPublished}
              />
              <Label htmlFor="isPublished">Published</Label>
            </div>
          </div>

          <div className="flex justify-between gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setIsPreviewOpen(true);
              }}
              disabled={!title.trim() || !content.trim()}
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving || !title.trim() || !subtitle.trim() || !slug.trim() || !content.trim()}
                className="bg-gradient-primary hover:shadow-glow"
              >
                {isSaving ? "Saving..." : editingIssue ? "Update" : "Create"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Newsletter Preview</DialogTitle>
            <DialogDescription>
              This is how the newsletter will appear to readers
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            {/* Header Image */}
            {headerImageUrl && (
              <div className="mb-8 rounded-lg overflow-hidden">
                <img 
                  src={headerImageUrl} 
                  alt={title}
                  className="w-full h-[300px] object-cover"
                />
              </div>
            )}

            {/* Title and Metadata */}
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent">
                {title || "Newsletter Title"}
              </h1>
              <p className="text-lg text-muted-foreground mb-4">
                {subtitle || "Newsletter subtitle"}
              </p>
              {publishedAt && (
                <p className="text-sm text-muted-foreground">
                  Published on {format(new Date(publishedAt), 'MMMM d, yyyy')}
                </p>
              )}
              {isPublished && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-500 mt-2">
                  Published
                </span>
              )}
            </div>

            {/* Content */}
            <div 
              className="prose prose-invert max-w-none"
              dangerouslySetInnerHTML={{ 
                __html: DOMPurify.sanitize(content || "<p>No content yet...</p>", {
                  ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'br', 'blockquote', 'code', 'pre', 'img', 'div', 'span'],
                  ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'class', 'style'],
                  ALLOW_DATA_ATTR: false
                })
              }}
            />

            {categories.length > 0 && (
              <div className="mt-6">
                <p className="text-sm text-muted-foreground mb-2">Categories:</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Badge key={cat} variant="secondary">
                      {cat}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {externalUrl && (
              <div className="mt-8 p-4 bg-muted/30 rounded-lg border border-border">
                <p className="text-sm text-muted-foreground mb-2">External Link:</p>
                <a 
                  href={externalUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-2"
                >
                  {externalUrl}
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              variant="outline"
              onClick={() => setIsPreviewOpen(false)}
            >
              Close Preview
            </Button>
            <Button
              onClick={() => {
                setIsPreviewOpen(false);
                if (!isDialogOpen) {
                  setIsDialogOpen(true);
                }
              }}
              className="bg-gradient-primary hover:shadow-glow"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default AdminNewsletterIssues;