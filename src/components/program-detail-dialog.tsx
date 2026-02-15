import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, ExternalLink, X } from "lucide-react";
import { Program } from "./program-card";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatDate } from "@/lib/formatters";

interface ProgramDetailDialogProps {
  program: Program;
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

export default function ProgramDetailDialog({
  program,
  open,
  onOpenChange,
}: ProgramDetailDialogProps) {
  const { t, lang } = useLanguage();
  const title = program.title ?? program.name ?? t("detail.program");
  const isTBA = program.deadline_tba === true;
  const deadlineSource = program.application_deadline ?? null;
  const formattedDeadline = deadlineSource ? formatDate(deadlineSource, lang, 'd MMM yyyy') : '';
  const isClosed = program.deadline_status === 'closed';
  let deadlineText = '';
  if (isTBA) {
    deadlineText = t("detail.tba");
  } else if (formattedDeadline) {
    deadlineText = formattedDeadline;
  } else if (isClosed) {
    deadlineText = t("detail.closed") || 'Closed';
  }
  const showDeadline = !!deadlineText;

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
              className="relative mx-auto w-full max-w-2xl rounded-lg bg-background border border-border shadow-xl overflow-y-auto max-h-[80vh]"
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
                  {program.logo_url && (
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <img
                        src={program.logo_url}
                        alt={`${title} logo`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <h2 id="modal-title" className="text-2xl mb-2">{title}</h2>
                    {program.category && (
                      <p className="text-base text-muted-foreground">
                        {program.category}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Key Info */}
                  <div className="space-y-3">
                    {showDeadline && (
                      <div className="flex items-center text-muted-foreground">
                        <Calendar className="h-5 w-5 me-3" />
                        <span className="font-medium">{t("detail.deadline")}:</span>
                        <span className="ms-2">{deadlineText}</span>
                      </div>
                    )}
                    {program.location && (
                      <div className="flex items-center text-muted-foreground">
                        <MapPin className="h-5 w-5 me-3" />
                        <span className="font-medium">{t("detail.location")}:</span>
                        <span className="ms-2">{program.location}</span>
                      </div>
                    )}
                  </div>

                  {/* Tags */}
                  {(program.industry || program.subIndustry) && (
                    <div className="flex flex-wrap gap-2">
                      {program.industry && (
                        <Badge variant="outline">{program.industry}</Badge>
                      )}
                      {program.subIndustry && (
                        <Badge variant="outline">{program.subIndustry}</Badge>
                      )}
                    </div>
                  )}

                  {/* Description */}
                  {program.description && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3">{t("detail.aboutProgram")}</h3>
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {program.description}
                      </p>
                    </div>
                  )}

                  {!program.description && program.short_desc && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3">{t("detail.aboutProgram")}</h3>
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {program.short_desc}
                      </p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t">
                    {program["Link to apply"] ? (
                      <Button
                        className="flex-1 bg-gradient-primary hover:shadow-glow transition-all duration-300"
                        asChild
                      >
                        <a
                          href={program["Link to apply"]}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {t("detail.apply")}
                          <ExternalLink className="h-4 w-4 ms-2" />
                        </a>
                      </Button>
                    ) : (
                      <Button
                        className="flex-1 bg-gradient-primary hover:shadow-glow transition-all duration-300"
                        onClick={closeModal}
                      >
                        {t("common.close")}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
