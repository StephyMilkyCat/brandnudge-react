import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "lucide-react"

import { cn } from "./utils"
import { Button, buttonVariants } from "./button"

const DEFAULT_MAX_PAGINATION_NODES = 7

type PaginationLinkProps = {
  isActive?: boolean
  size?: React.ComponentProps<typeof Button>["size"]
} & React.ComponentProps<"a">

export type PaginationBarProps = {
  totalPages: number
  currentPage: number
  onPageChange: (page: number) => void
  /** Max number of page/ellipsis nodes shown (default 7). */
  maxPaginationNodes?: number
  className?: string
}

const Pagination = ({ className, ...props }: React.ComponentProps<"nav">) => (
  <nav
    role="navigation"
    aria-label="pagination"
    data-slot="pagination"
    className={cn("mx-auto flex w-full justify-center", className)}
    {...props}
  />
)

const PaginationContent = ({
  className,
  ...props
}: React.ComponentProps<"ul">) => (
  <ul
    data-slot="pagination-content"
    className={cn("flex flex-row items-center gap-1", className)}
    {...props}
  />
)

const PaginationItem = ({ ...props }: React.ComponentProps<"li">) => (
  <li data-slot="pagination-item" {...props} />
)

const PaginationLink = ({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) => (
  <a
    aria-current={isActive ? "page" : undefined}
    data-slot="pagination-link"
    data-active={isActive}
    className={cn(
      buttonVariants({
        variant: isActive ? "outline" : "ghost",
        size,
      }),
      className
    )}
    {...props}
  />
)

const PaginationPrevious = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to previous page"
    size="default"
    className={cn("gap-1 px-2.5 sm:pl-2.5", className)}
    {...props}
  >
    <ChevronLeftIcon />
    <span className="hidden sm:block">Previous</span>
  </PaginationLink>
)

const PaginationNext = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to next page"
    size="default"
    className={cn("gap-1 px-2.5 sm:pr-2.5", className)}
    {...props}
  >
    <span className="hidden sm:block">Next</span>
    <ChevronRightIcon />
  </PaginationLink>
)

const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<"span">) => (
  <span
    aria-hidden
    data-slot="pagination-ellipsis"
    className={cn("flex size-9 items-center justify-center", className)}
    {...props}
  >
    <MoreHorizontalIcon className="size-4" />
    <span className="sr-only">More pages</span>
  </span>
)

/** Returns page numbers and 'ellipsis' so the bar has at most maxNodes nodes. */
const getPaginationNodes = (
  totalPages: number,
  currentPage: number,
  maxNodes: number
): (number | "ellipsis")[] => {
  if (totalPages <= maxNodes) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const result: (number | "ellipsis")[] = [1]
  if (currentPage > 3) {
    result.push("ellipsis")
  }
  for (let p = currentPage - 1; p <= currentPage + 1; p++) {
    if (p > 1 && p < totalPages) {
      result.push(p)
    }
  }
  if (currentPage < totalPages - 2) {
    result.push("ellipsis")
  }
  if (totalPages > 1) {
    result.push(totalPages)
  }
  return result
}

const PaginationBar = ({
  totalPages,
  currentPage,
  onPageChange,
  maxPaginationNodes = DEFAULT_MAX_PAGINATION_NODES,
  className,
}: PaginationBarProps) => {
  if (totalPages <= 1) return null
  return (
    <Pagination className={cn("mt-8", className)}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={e => {
              e.preventDefault()
              onPageChange(currentPage - 1)
            }}
            className={
              currentPage === 1
                ? "pointer-events-none opacity-50"
                : "cursor-pointer"
            }
          />
        </PaginationItem>
        {getPaginationNodes(totalPages, currentPage, maxPaginationNodes).map(
          (node, index) =>
            node === "ellipsis" ? (
              <PaginationItem key={`ellipsis-${index}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={node}>
                <PaginationLink
                  onClick={e => {
                    e.preventDefault()
                    onPageChange(node)
                  }}
                  isActive={currentPage === node}
                  className="cursor-pointer"
                >
                  {node}
                </PaginationLink>
              </PaginationItem>
            )
        )}
        <PaginationItem>
          <PaginationNext
            onClick={e => {
              e.preventDefault()
              onPageChange(currentPage + 1)
            }}
            className={
              currentPage === totalPages
                ? "pointer-events-none opacity-50"
                : "cursor-pointer"
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export { PaginationBar }
