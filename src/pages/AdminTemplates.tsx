import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Home, Plus, Pencil, Trash2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AdminGuard from "@/routes/AdminGuard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { getThumbnailUrl, Template } from "@/hooks/useTemplates";

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "",
  tags: "",
  is_paid: false,
  preview_url: "",
};

export default function AdminTemplates() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Template | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    const { data, error } = await (supabase
      .from("templates" as any)
      .select("*")
      .order("created_at", { ascending: false }) as any);
    if (error) {
      console.error("Failed to fetch templates:", error);
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
    setTemplates((data || []) as Template[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFile(null);
    setThumbnail(null);
    setDialogOpen(true);
  };

  const openEdit = (tpl: Template) => {
    setEditing(tpl);
    setForm({
      title: tpl.title,
      description: tpl.description || "",
      category: tpl.category || "",
      tags: (tpl.tags || []).join(", "),
      is_paid: tpl.is_paid,
      preview_url: tpl.preview_url || "",
    });
    setFile(null);
    setThumbnail(null);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast({ title: "Title required", variant: "destructive" });
      return;
    }
    if (!editing && !file) {
      toast({ title: "File required for new template", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      let filePath = editing?.file_path || "";
      let fileName = editing?.file_name || "";
      let fileType = editing?.file_type || "";
      let thumbnailPath = editing?.thumbnail_path || "";

      // Upload file
      if (file) {
        const ext = file.name.split(".").pop() || "";
        const storagePath = `${crypto.randomUUID()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("templates-files")
          .upload(storagePath, file, { upsert: true });
        if (uploadErr) throw uploadErr;
        filePath = storagePath;
        fileName = file.name;
        fileType = ext.toLowerCase();
      }

      // Upload thumbnail
      if (thumbnail) {
        const ext = thumbnail.name.split(".").pop() || "";
        const storagePath = `${crypto.randomUUID()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("templates-thumbnails")
          .upload(storagePath, thumbnail, { upsert: true });
        if (uploadErr) throw uploadErr;
        thumbnailPath = storagePath;
      }

      const tags = form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const record: any = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        category: form.category.trim() || null,
        tags,
        is_paid: form.is_paid,
        file_path: filePath,
        file_name: fileName,
        file_type: fileType,
        thumbnail_path: thumbnailPath || null,
        preview_url: form.preview_url.trim() || null,
      };

      if (editing) {
        const { error } = await (supabase
          .from("templates" as any)
          .update(record)
          .eq("id", editing.id) as any);
        if (error) throw error;
        toast({ title: "Template updated" });
      } else {
        record.created_by = user?.id;
        const { error } = await (supabase.from("templates" as any).insert(record) as any);
        if (error) throw error;
        toast({ title: "Template created" });
      }

      setDialogOpen(false);
      fetchTemplates();
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tpl: Template) => {
    try {
      // Delete files from storage
      if (tpl.file_path) {
        await supabase.storage.from("templates-files").remove([tpl.file_path]);
      }
      if (tpl.thumbnail_path) {
        await supabase.storage.from("templates-thumbnails").remove([tpl.thumbnail_path]);
      }
      const { error } = await (supabase.from("templates" as any).delete().eq("id", tpl.id) as any);
      if (error) throw error;
      toast({ title: "Template deleted" });
      fetchTemplates();
    } catch (err: any) {
      toast({ title: "Delete failed", description: err.message, variant: "destructive" });
    }
  };

  return (
    <AdminGuard>
      <div className="p-6 space-y-6" style={{ paddingTop: "calc(5rem + 2rem)" }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2">Templates</h1>
            <p className="text-muted-foreground">Manage downloadable templates.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={openCreate} size="sm">
              <Plus className="h-4 w-4 me-1" />
              Add Template
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Admin Home
              </Link>
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : templates.length === 0 ? (
          <Card className="rounded-2xl">
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No templates yet</h3>
              <p className="text-muted-foreground mb-4">Click "Add Template" to create your first template.</p>
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4 me-1" />
                Add Template
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="border rounded-xl overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Thumb</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Access</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-end">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.map((tpl) => {
                  const thumb = getThumbnailUrl(tpl.thumbnail_path);
                  return (
                    <TableRow key={tpl.id}>
                      <TableCell>
                        {thumb ? (
                          <img src={thumb} alt="" className="h-10 w-10 rounded object-cover" />
                        ) : (
                          <div className="h-10 w-10 rounded bg-muted flex items-center justify-center text-lg">
                            📄
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{tpl.title}</TableCell>
                      <TableCell>{tpl.category || "—"}</TableCell>
                      <TableCell>
                        <Badge variant={tpl.is_paid ? "default" : "outline"}>
                          {tpl.is_paid ? "Premium" : "Free"}
                        </Badge>
                      </TableCell>
                      <TableCell>{tpl.file_type?.toUpperCase() || "—"}</TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(tpl)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete "{tpl.title}"?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently remove the template and its files.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(tpl)}>
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Template" : "Add Template"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
              />
            </div>
            <div>
              <Label>Category</Label>
              <Input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="e.g. Business Plan, Pitch Deck"
              />
            </div>
            <div>
              <Label>Tags (comma-separated)</Label>
              <Input
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="startup, pitch, finance"
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.is_paid}
                onCheckedChange={(v) => setForm({ ...form, is_paid: v })}
              />
              <Label>Premium only</Label>
            </div>
            <div>
              <Label>File {!editing && "*"}</Label>
              <Input
                type="file"
                accept=".pdf,.docx,.pptx,.xlsx,.zip,.doc,.ppt,.xls"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              {editing && !file && (
                <p className="text-xs text-muted-foreground mt-1">
                  Current: {editing.file_name || editing.file_path}
                </p>
              )}
            </div>
            <div>
              <Label>Thumbnail (image)</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
              />
            </div>
            <div>
              <Label>Preview URL (optional, for embeds)</Label>
              <Input
                value={form.preview_url}
                onChange={(e) => setForm({ ...form, preview_url: e.target.value })}
                placeholder="https://..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : editing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminGuard>
  );
}
