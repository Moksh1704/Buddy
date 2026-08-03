import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

type PageItem = number | "ellipsis-start" | "ellipsis-end";

const SIBLING_COUNT = 2;

/** Builds a condensed list of page numbers with ellipses for large page counts. */
function getPageItems(currentPage: number, totalPages: number): PageItem[] {
  const totalVisibleNumbers = SIBLING_COUNT * 2 + 5;

  if (totalPages <= totalVisibleNumbers) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const leftSibling = Math.max(currentPage - SIBLING_COUNT, 1);
  const rightSibling = Math.min(currentPage + SIBLING_COUNT, totalPages);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  const items: PageItem[] = [1];

  if (showLeftEllipsis) {
    items.push("ellipsis-start");
  } else {
    for (let page = 2; page < leftSibling; page++) {
      items.push(page);
    }
  }

  for (
    let page = Math.max(leftSibling, 2);
    page <= Math.min(rightSibling, totalPages - 1);
    page++
  ) {
    items.push(page);
  }

  if (showRightEllipsis) {
    items.push("ellipsis-end");
  } else {
    for (let page = rightSibling + 1; page < totalPages; page++) {
      items.push(page);
    }
  }

  items.push(totalPages);

  return items;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pageItems = getPageItems(currentPage, totalPages);
  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  const goToPage = (page: number) => {
    if (page === currentPage || page < 1 || page > totalPages) return;
    onPageChange(page);
  };

  return (
    <nav aria-label="Pagination" className="flex justify-center">
      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        <li>
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={isFirstPage}
            aria-label="Go to previous page"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </li>

        {pageItems.map((item) => (
          <li key={item}>
            {item === "ellipsis-start" || item === "ellipsis-end" ? (
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center text-muted-foreground"
              >
                <MoreHorizontal className="h-4 w-4" />
              </span>
            ) : (
              <button
                type="button"
                onClick={() => goToPage(item)}
                aria-label={`Go to page ${item}`}
                aria-current={item === currentPage ? "page" : undefined}
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium transition-colors duration-200 ${
                  item === currentPage
                    ? "bg-foreground text-background"
                    : "border border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                {item}
              </button>
            )}
          </li>
        ))}

        <li>
          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={isLastPage}
            aria-label="Go to next page"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  );
}