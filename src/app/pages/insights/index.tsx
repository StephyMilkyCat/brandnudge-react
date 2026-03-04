import { useEffect, useState } from "react"
import { useSearchParams, Link } from "react-router"
import {
  fetchSqlInsights,
  type SqlInsightListItem,
  type SqlInsightListMeta,
} from "../../services/sql-insights-api"
import { Button } from "../../components/ui/button"
import { Card } from "../../components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table"
import { ArrowLeft } from "lucide-react"
import Navigation from "../../components/navigation"
import { PaginationBar } from "../../components/ui/pagination"

const LIMIT = 50

const defaultMeta: SqlInsightListMeta = {
  total: 0,
  page: 1,
  limit: LIMIT,
  totalPages: 1,
}

const InsightsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1)
  const [items, setItems] = useState<SqlInsightListItem[]>([])
  const [meta, setMeta] = useState<SqlInsightListMeta>(defaultMeta)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchSqlInsights({ page, limit: LIMIT })
      .then(({ items: list, meta: m }) => {
        if (!cancelled) {
          setItems(Array.isArray(list) ? list : [])
          setMeta(m ?? defaultMeta)
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load insights"
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [page])

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > meta.totalPages) return
    setSearchParams({ page: String(newPage) })
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4">
            <Link to="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl mb-8 text-gray-900">Insights</h1>

          {error && (
            <div className="mb-4 text-red-600" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-xl text-gray-600">Loading insights...</div>
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="w-[100px]" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(items ?? []).length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={3}
                          className="text-center py-8 text-gray-600"
                        >
                          No insights found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      (items ?? []).map((row, index) => (
                        <TableRow key={row.id || `row-${index}`}>
                          <TableCell className="font-medium">
                            {row.serial}
                          </TableCell>
                          <TableCell>{row.description ?? "—"}</TableCell>
                          <TableCell>
                            <Link to={`/insights/${row.id}`}>
                              <Button
                                variant="link"
                                size="sm"
                                className="p-0 h-auto"
                              >
                                View
                              </Button>
                            </Link>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-sm text-gray-600 order-2 sm:order-1">
                  Page {meta.page} of {meta.totalPages}
                  {meta.total > 0 && (
                    <span className="ml-2">
                      ({meta.total} insight{meta.total !== 1 ? "s" : ""} total)
                    </span>
                  )}
                </p>
                <div className="order-1 sm:order-2">
                  <PaginationBar
                    totalPages={meta.totalPages}
                    currentPage={meta.page}
                    onPageChange={handlePageChange}
                  />
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}

export default InsightsPage
