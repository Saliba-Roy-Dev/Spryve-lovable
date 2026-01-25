import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";

interface WindowedPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

/**
 * Generates page numbers with ellipsis for windowed pagination
 * Always shows: first pages, window around current, last pages
 * Ellipsis appears only when there's a gap
 */
function generatePageNumbers(currentPage: number, totalPages: number, isMobile: boolean): (number | 'ellipsis-start' | 'ellipsis-end')[] {
  // If total pages <= 5, show all
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis-start' | 'ellipsis-end')[] = [];
  
  if (isMobile) {
    // Mobile: [1] ... [current] ... [last]
    pages.push(1);
    if (currentPage > 2) {
      pages.push('ellipsis-start');
    }
    if (currentPage !== 1 && currentPage !== totalPages) {
      pages.push(currentPage);
    }
    if (currentPage < totalPages - 1) {
      pages.push('ellipsis-end');
    }
    pages.push(totalPages);
  } else {
    // Desktop: [1] [2] [3] ... [current-1] [current] [current+1] ... [last-2] [last-1] [last]
    const startPages = [1, 2, 3];
    const endPages = [totalPages - 2, totalPages - 1, totalPages];
    const windowPages = [currentPage - 1, currentPage, currentPage + 1].filter(
      p => p > 0 && p <= totalPages
    );

    // Combine all unique pages
    const allPages = new Set<number>();
    startPages.forEach(p => { if (p <= totalPages) allPages.add(p); });
    windowPages.forEach(p => allPages.add(p));
    endPages.forEach(p => { if (p > 0) allPages.add(p); });

    // Sort and convert to array
    const sortedPages = Array.from(allPages).sort((a, b) => a - b);

    // Add ellipsis where there are gaps
    for (let i = 0; i < sortedPages.length; i++) {
      const page = sortedPages[i];
      const prevPage = sortedPages[i - 1];

      if (prevPage !== undefined && page - prevPage > 1) {
        // There's a gap, add ellipsis
        if (prevPage < currentPage) {
          pages.push('ellipsis-start');
        } else {
          pages.push('ellipsis-end');
        }
      }
      pages.push(page);
    }
  }

  return pages;
}

export function WindowedPagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: WindowedPaginationProps) {
  const { t, dir } = useLanguage();
  const [jumpValue, setJumpValue] = React.useState("");
  const [showJumpStart, setShowJumpStart] = React.useState(false);
  const [showJumpEnd, setShowJumpEnd] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);

  const isRTL = dir === 'rtl';

  // Detect mobile
  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const pages = React.useMemo(
    () => generatePageNumbers(currentPage, totalPages, isMobile),
    [currentPage, totalPages, isMobile]
  );

  const handleJump = (closeCallback: () => void) => {
    const pageNum = parseInt(jumpValue, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      onPageChange(pageNum);
      setJumpValue("");
      closeCallback();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, closeCallback: () => void) => {
    if (e.key === 'Enter') {
      handleJump(closeCallback);
    } else if (e.key === 'Escape') {
      setJumpValue("");
      closeCallback();
    }
  };

  if (totalPages <= 1) return null;

  // In RTL, we swap the visual direction of prev/next icons
  const PrevIcon = isRTL ? ChevronRight : ChevronLeft;
  const NextIcon = isRTL ? ChevronLeft : ChevronRight;

  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      className={cn("flex justify-center", className)}
    >
      <ul className="flex flex-row items-center gap-1">
        {/* Previous */}
        <li>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label={t("pagination.previous")}
            className="gap-1 px-2 sm:px-3"
          >
            <PrevIcon className="h-4 w-4" />
            <span className="hidden sm:inline">{t("pagination.previous")}</span>
          </Button>
        </li>

        {/* Page Numbers */}
        {pages.map((page, index) => {
          if (page === 'ellipsis-start') {
            return (
              <li key={`ellipsis-start-${index}`}>
                {showJumpStart ? (
                  <div className="flex items-center">
                    <Input
                      type="number"
                      min={1}
                      max={totalPages}
                      value={jumpValue}
                      onChange={(e) => setJumpValue(e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, () => setShowJumpStart(false))}
                      onBlur={() => {
                        setTimeout(() => {
                          setShowJumpStart(false);
                          setJumpValue("");
                        }, 150);
                      }}
                      placeholder="#"
                      className="w-12 h-9 text-center text-sm"
                      autoFocus
                      aria-label={t("pagination.goToPage")}
                    />
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowJumpStart(true)}
                    aria-label={t("pagination.goToPage")}
                    className="h-9 w-9"
                  >
                    <span className="text-muted-foreground">…</span>
                  </Button>
                )}
              </li>
            );
          }

          if (page === 'ellipsis-end') {
            return (
              <li key={`ellipsis-end-${index}`}>
                {showJumpEnd ? (
                  <div className="flex items-center">
                    <Input
                      type="number"
                      min={1}
                      max={totalPages}
                      value={jumpValue}
                      onChange={(e) => setJumpValue(e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, () => setShowJumpEnd(false))}
                      onBlur={() => {
                        setTimeout(() => {
                          setShowJumpEnd(false);
                          setJumpValue("");
                        }, 150);
                      }}
                      placeholder="#"
                      className="w-12 h-9 text-center text-sm"
                      autoFocus
                      aria-label={t("pagination.goToPage")}
                    />
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowJumpEnd(true)}
                    aria-label={t("pagination.goToPage")}
                    className="h-9 w-9"
                  >
                    <span className="text-muted-foreground">…</span>
                  </Button>
                )}
              </li>
            );
          }

          const isActive = currentPage === page;
          return (
            <li key={page}>
              <Button
                variant={isActive ? "default" : "ghost"}
                size="icon"
                onClick={() => onPageChange(page)}
                aria-label={`${t("pagination.page")} ${page}`}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "h-9 w-9",
                  isActive && "pointer-events-none"
                )}
              >
                {page}
              </Button>
            </li>
          );
        })}

        {/* Next */}
        <li>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label={t("pagination.next")}
            className="gap-1 px-2 sm:px-3"
          >
            <span className="hidden sm:inline">{t("pagination.next")}</span>
            <NextIcon className="h-4 w-4" />
          </Button>
        </li>
      </ul>
    </nav>
  );
}

export default WindowedPagination;
