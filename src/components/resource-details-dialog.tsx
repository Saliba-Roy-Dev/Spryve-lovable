import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, X } from "lucide-react";
import { Resource } from "./resource-card";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ResourceDetailsDialogProps {
  resource: Resource & { description?: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MODAL_VARIANTS = {
  hidden: { opacity: 0, scale: 0.98, y: 6 },
  visible: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.96, y: 6 }
};

const MODAL_TRANSITION = {
  visible: { duration: 0.28, ease: "easeOut" },
  exit: { duration: 0.22, ease: "easeIn" }
};

const BACKDROP_VARIANTS = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 }
};

const BACKDROP_TRANSITION = { duration: 0.2 };

export default function ResourceDetailsDialog({
  resource,
  open,
  onOpenChange,
}: ResourceDetailsDialogProps) {
  const { t } = useLanguage();
  
  const closeModal = () => onOpenChange(false);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    }
    
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) closeModal();
    };
    document.addEventListener("keydown", onKey);
    
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.removeProperty("overflow");
    };
  }, [open]);

  // Don't render if resource is null
  if (!resource) {
    return null;
  }
  
  const handleTakeMeToIt = () => {
    if (resource.external_url) {
      window.open(resource.external_url, '_blank', 'noopener,noreferrer');
    }
  };

  const fullDescription = resource.description || resource.short_desc;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-50 bg-black/50"
            variants={BACKDROP_VARIANTS}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={BACKDROP_TRANSITION}
            onClick={closeModal}
            aria-hidden
          />
          
          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              key="modal"
              className="relative mx-auto w-full max-w-2xl rounded-lg bg-background border border-border shadow-xl flex flex-col max-h-[80vh]"
              variants={MODAL_VARIANTS}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={MODAL_TRANSITION}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-title"
            >
              <motion.button
                onClick={closeModal}
                aria-label={t("common.close")}
                whileHover={{ rotate: 90, scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="absolute top-3 end-3 z-10 rounded-full bg-black/20 backdrop-blur-sm p-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors shadow-md hover:shadow-glow group"
              >
                <X size={18} strokeWidth={2.2} className="group-hover:drop-shadow-[0_0_6px_hsl(var(--primary)/0.5)]" />
              </motion.button>

              <div className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  {resource.logo_url && (
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <img
                        src={resource.logo_url}
                        alt={`${resource.title} logo`}
                        className="w-full h-full object-contain p-2"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <h2 id="modal-title" className="text-2xl font-semibold">{resource.title}</h2>
                    {resource.kind && (
                      <div className="mt-2">
                        <Badge variant="outline" className="text-xs">
                          {resource.kind.split('-').map(word => 
                            word.charAt(0).toUpperCase() + word.slice(1)
                          ).join(' ')}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto pe-2 space-y-4 max-h-[50vh]">
                  <div>
                    <h3 className="text-lg font-semibold mb-3">{t("detail.aboutResource")}</h3>
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {fullDescription}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border/60 mt-4">
                  {resource.external_url ? (
                    <Button
                      className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300"
                      onClick={handleTakeMeToIt}
                      aria-label={`${t("detail.visit")} ${resource.title}`}
                    >
                      {t("detail.takeMeToIt")}
                      <ExternalLink className="h-4 w-4 ms-2" />
                    </Button>
                  ) : (
                    <div className="text-center">
                      <Button
                        className="w-full"
                        disabled
                        aria-label={t("detail.linkComingSoon")}
                      >
                        {t("detail.linkComingSoon")}
                      </Button>
                      <p className="text-xs text-muted-foreground mt-2">
                        {t("detail.linkComingSoonDesc")}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
