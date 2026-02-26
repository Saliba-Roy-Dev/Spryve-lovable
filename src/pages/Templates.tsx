import { useState, useMemo } from "react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { useTemplates, getThumbnailUrl, downloadTemplate, Template } from "@/hooks/useTemplates";
import { useIsPaid } from "@/hooks/useIsPaid";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Download, Eye, FileText, Lock, ArrowUpDown } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

type SortOption = "newest" | "alphabetical";

const FILE_TYPE_ICONS: Record<string, string> = {
  pdf: "📄",
  docx: "📝",
  pptx: "📊",
  xlsx: "📈",
  zip: "📦",
};

export default function Templates() {
  const { templates, isLoading, error, isEmpty } = useTemplates();
  const { isPaid } = useIsPaid();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortOption>("newest");
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    templates.forEach((t) => t.category && cats.add(t.category));
    return Array.from(cats).sort();
  }, [templates]);

  const filtered = useMemo(() => {
    let result = [...templates];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description || "").toLowerCase().includes(q) ||
          (t.tags || []).some((tag) => tag.toLowerCase().includes(q))
      );
    }
    if (category !== "all") {
      result = result.filter((t) => t.category === category);
    }
    if (sort === "alphabetical") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }
    return result;
  }, [templates, search, category, sort]);

  const handleDownload = async (template: Template) => {
    if (!user) {
      navigate("/auth");
      return;
    }
    if (template.is_paid && !isPaid) {
      navigate("/subscription");
      return;
    }
    setDownloading(template.id);
    try {
      const url = await downloadTemplate(template.id);
      window.open(url, "_blank");
    } catch (err: any) {
      toast({ title: "Download failed", description: err.message, variant: "destructive" });
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <div className="bg-gradient-subtle pt-16 flex-1">
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {/* Hero */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 bg-popover"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <FileText className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Templates Library</span>
            </motion.div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight tracking-tight bg-gradient-primary bg-clip-text text-transparent">
              Ready-to-Use Templates
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Download professionally crafted templates to accelerate your startup journey.
            </p>
          </motion.div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 max-w-4xl mx-auto mb-8">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search templates..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="ps-10 h-12 text-base rounded-xl"
              />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full sm:w-48 h-12 rounded-xl">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
              <SelectTrigger className="w-full sm:w-48 h-12 rounded-xl">
                <ArrowUpDown className="h-4 w-4 me-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="alphabetical">A–Z</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="rounded-2xl overflow-hidden">
                  <Skeleton className="h-40 w-full" />
                  <CardContent className="p-4 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="text-center py-16">
              <p className="text-destructive mb-4">{error}</p>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Retry
              </Button>
            </div>
          )}

          {/* Empty */}
          {!isLoading && !error && filtered.length === 0 && (
            <div className="text-center py-16">
              <FileText className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                {isEmpty ? "No templates yet" : "No matching templates"}
              </h3>
              <p className="text-muted-foreground">
                {isEmpty ? "Check back soon for new templates." : "Try adjusting your search or filters."}
              </p>
            </div>
          )}

          {/* Grid */}
          {!isLoading && !error && filtered.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((tpl) => {
                const thumb = getThumbnailUrl(tpl.thumbnail_path);
                const locked = tpl.is_paid && !isPaid;
                return (
                  <Card key={tpl.id} className="rounded-2xl overflow-hidden hover:shadow-lg transition-shadow group">
                    {/* Thumbnail */}
                    <div className="relative h-40 bg-muted flex items-center justify-center overflow-hidden">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={tpl.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <span className="text-4xl">{FILE_TYPE_ICONS[tpl.file_type || ""] || "📄"}</span>
                      )}
                      {/* Badges */}
                      <div className="absolute top-2 end-2 flex gap-1.5">
                        {tpl.category && (
                          <Badge variant="secondary" className="text-xs">{tpl.category}</Badge>
                        )}
                        <Badge variant={tpl.is_paid ? "default" : "outline"} className="text-xs">
                          {tpl.is_paid ? "Premium" : "Free"}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-4 space-y-3">
                      <h3 className="font-semibold text-foreground line-clamp-1">{tpl.title}</h3>
                      {tpl.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">{tpl.description}</p>
                      )}
                      {/* Tags */}
                      {tpl.tags && tpl.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {tpl.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                              {tag}
                            </span>
                          ))}
                          {tpl.tags.length > 3 && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                              +{tpl.tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                      {/* Actions */}
                      <div className="flex gap-2 pt-1">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => setPreviewTemplate(tpl)}
                        >
                          <Eye className="h-4 w-4 me-1" />
                          Preview
                        </Button>
                        <Button
                          size="sm"
                          className="flex-1"
                          disabled={downloading === tpl.id}
                          onClick={() => handleDownload(tpl)}
                        >
                          {locked ? (
                            <>
                              <Lock className="h-4 w-4 me-1" />
                              Unlock
                            </>
                          ) : (
                            <>
                              <Download className="h-4 w-4 me-1" />
                              {downloading === tpl.id ? "…" : "Download"}
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </main>
      </div>
      <Footer />

      {/* Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-auto">
          {previewTemplate && (
            <>
              <DialogHeader>
                <DialogTitle>{previewTemplate.title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {/* PDF preview */}
                {previewTemplate.file_type === "pdf" && previewTemplate.preview_url ? (
                  <iframe
                    src={previewTemplate.preview_url}
                    className="w-full h-[60vh] rounded-lg border"
                    title="PDF Preview"
                  />
                ) : previewTemplate.preview_url ? (
                  <iframe
                    src={previewTemplate.preview_url}
                    className="w-full h-[60vh] rounded-lg border"
                    title="Preview"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 bg-muted rounded-lg">
                    {getThumbnailUrl(previewTemplate.thumbnail_path) ? (
                      <img
                        src={getThumbnailUrl(previewTemplate.thumbnail_path)!}
                        alt={previewTemplate.title}
                        className="max-h-64 rounded-lg mb-4"
                      />
                    ) : (
                      <span className="text-6xl mb-4">
                        {FILE_TYPE_ICONS[previewTemplate.file_type || ""] || "📄"}
                      </span>
                    )}
                    <p className="text-muted-foreground text-sm">
                      Download the file to view its full contents.
                    </p>
                  </div>
                )}
                {previewTemplate.description && (
                  <p className="text-muted-foreground">{previewTemplate.description}</p>
                )}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {previewTemplate.file_type && (
                    <Badge variant="outline">{previewTemplate.file_type.toUpperCase()}</Badge>
                  )}
                  {previewTemplate.file_name && <span>{previewTemplate.file_name}</span>}
                </div>
                <Button
                  className="w-full"
                  onClick={() => {
                    handleDownload(previewTemplate);
                    setPreviewTemplate(null);
                  }}
                >
                  {previewTemplate.is_paid && !isPaid ? (
                    <>
                      <Lock className="h-4 w-4 me-2" />
                      Upgrade to Download
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 me-2" />
                      Download
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
