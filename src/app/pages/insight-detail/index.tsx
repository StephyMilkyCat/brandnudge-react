import { useEffect, useState } from "react"
import { useParams, Link } from "react-router"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism"
import { AgGridReact } from "ag-grid-react"
import {
  ModuleRegistry,
  AllCommunityModule,
  type ColDef,
  type GetRowIdParams,
} from "ag-grid-community"
import "ag-grid-community/styles/ag-grid.css"
import "ag-grid-community/styles/ag-theme-alpine.css"
import {
  fetchSqlInsightById,
  type SqlInsightDetail,
} from "../../services/sql-insights-api"
import { Button } from "../../components/ui/button"
import { Card } from "../../components/ui/card"
import { ArrowLeft } from "lucide-react"
import Navigation from "../../components/navigation"

ModuleRegistry.registerModules([AllCommunityModule])

const InsightDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const [insight, setInsight] = useState<SqlInsightDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchSqlInsightById(id)
      .then(data => {
        if (!cancelled) setInsight(data ?? null)
      })
      .catch(err => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load insight"
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-xl text-gray-600">Loading insight...</div>
        </div>
      </>
    )
  }

  if (error || !insight) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="text-xl text-gray-600 mb-4">
              {error ?? "Insight not found."}
            </div>
            <Link to="/insights">
              <Button>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Insights
              </Button>
            </Link>
          </div>
        </div>
      </>
    )
  }

  const dataset = insight.dataset ?? []
  const columnDefs: ColDef[] =
    dataset.length > 0
      ? Object.keys(dataset[0]).map(key => ({
          field: key,
          headerName: key,
          flex: 1,
          minWidth: 120,
        }))
      : []

  const defaultColDef: ColDef = {
    filter: true,
    floatingFilter: true,
    resizable: true,
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4">
            <Link to="/insights">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Insights
              </Button>
            </Link>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <h2 className="text-2xl mb-8 text-gray-900">
            {insight.description ?? "—"}
          </h2>
          {/* <Card className="p-6 mb-8">
            <h2 className="text-xl font-semibold mb-2 text-gray-800">
              Description
            </h2>
            <p className="text-gray-700 whitespace-pre-wrap">
              {insight.description ?? "—"}
            </p>
          </Card> */}
          {insight.sql != null && insight.sql.trim() !== "" && (
            <Card className="p-6 mb-8 overflow-hidden">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">SQL</h2>
              <div className="rounded-lg overflow-hidden text-sm">
                <SyntaxHighlighter
                  language="sql"
                  style={vscDarkPlus}
                  showLineNumbers
                  customStyle={{ margin: 0 }}
                >
                  {insight.sql}
                </SyntaxHighlighter>
              </div>
            </Card>
          )}
          /** Dataset table rendered with AG Grid. */
          <Card className="p-6 overflow-hidden">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Dataset
            </h2>
            {columnDefs.length === 0 ? (
              <p className="text-gray-600">No data.</p>
            ) : (
              <div className="min-h-[200px] ag-theme-alpine">
                <AgGridReact
                  columnDefs={columnDefs}
                  defaultColDef={defaultColDef}
                  domLayout="autoHeight"
                  pagination
                  paginationPageSize={200}
                  rowData={dataset}
                  getRowId={(params: GetRowIdParams) =>
                    (
                      (
                        params.data as
                          | { id?: string | number }
                          | null
                          | undefined
                      )?.id ??
                      params.rowIndex ??
                      0
                    ).toString()
                  }
                />
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}

export default InsightDetailPage
