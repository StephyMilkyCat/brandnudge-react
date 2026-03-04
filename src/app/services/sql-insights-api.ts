import apiClient from "./api-client"

export interface SqlInsightListItem {
  id: string
  serial: string
  description: string | null
}

export interface SqlInsightListMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface SqlInsightListResponse {
  items: SqlInsightListItem[]
  total: number
  meta: SqlInsightListMeta
}

export interface SqlInsightDetail {
  id: string
  serial: string
  description: string | null
  sql: string | null
  dataset: Record<string, unknown>[]
}

function normalizeListItem(raw: unknown): SqlInsightListItem {
  if (raw !== null && typeof raw === "object") {
    const o = raw as Record<string, unknown> & {
      dataValues?: Record<string, unknown>
    }
    const id = o.id ?? o.dataValues?.id
    const serial = o.serial ?? o.dataValues?.serial
    const description = o.description ?? o.dataValues?.description
    return {
      id: id != null ? String(id) : "",
      serial: serial != null ? String(serial) : "",
      description: description != null ? String(description) : null,
    }
  }
  return { id: "", serial: "", description: null }
}

interface WrappedListResponse {
  success?: boolean
  data?: {
    items?: unknown[]
    total?: number
    meta?: {
      total?: number
      page?: number
      limit?: number
      totalPages?: number
    }
  }
}

export async function fetchSqlInsights(params: {
  page?: number
  limit?: number
}): Promise<SqlInsightListResponse> {
  const { data } = await apiClient.get<WrappedListResponse>("/sql-insights", {
    params: { page: params.page ?? 1, limit: params.limit ?? 20 },
  })
  const payload = data?.data
  const rawItems = Array.isArray(payload?.items) ? payload.items : []
  const total = typeof payload?.total === "number" ? payload.total : 0
  const metaPayload = payload?.meta
  const page = params.page ?? 1
  const limit = params.limit ?? 20
  const meta: SqlInsightListMeta = {
    total,
    page: typeof metaPayload?.page === "number" ? metaPayload.page : page,
    limit: typeof metaPayload?.limit === "number" ? metaPayload.limit : limit,
    totalPages:
      typeof metaPayload?.totalPages === "number"
        ? metaPayload.totalPages
        : Math.ceil(total / limit) || 1,
  }
  return {
    items: rawItems.map(normalizeListItem),
    total,
    meta,
  }
}

interface WrappedDetailResponse {
  success?: boolean
  data?: SqlInsightDetail
}

export async function fetchSqlInsightById(
  id: string
): Promise<SqlInsightDetail | null> {
  try {
    const { data } = await apiClient.get<
      WrappedDetailResponse | SqlInsightDetail
    >(`/sql-insights/${id}`)
    const isWrapped =
      data != null &&
      typeof data === "object" &&
      "data" in data &&
      (data as WrappedDetailResponse).data != null
    const payload = isWrapped
      ? (data as WrappedDetailResponse).data
      : (data as SqlInsightDetail)
    return payload ?? null
  } catch (err: unknown) {
    if (err && typeof err === "object" && "response" in err) {
      const response = (err as { response?: { status?: number } }).response
      if (response?.status === 404) return null
    }
    throw err
  }
}
