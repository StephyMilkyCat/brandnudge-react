import apiClient from "./api-client"

export interface Entity {
  id: string
  name: string
  [key: string]: unknown
}

export interface Product {
  id: string
  product_id: string
  product_title: string
  image_url: string
  brand: string
  manufacturer: string
  category: string
  ean?: string
}

export interface PriceObservation {
  date: string
  retailer: string
  price: number
}

export interface ProductDetail {
  product: Product
  trend: PriceObservation[]
}

interface ListApiResponse {
  items?: Array<{ id: string; name?: string }>
  total?: number
}

interface EntitiesApiResponse {
  items?: Array<{ _id: string; name?: string; type?: string }>
  total?: number
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

interface ProductsApiResponse {
  items?: Array<Record<string, unknown> & { _id?: string }>
  total?: number
  meta?: PaginationMeta
}

/** API may return { success, data } wrapper; unwrap to get payload. */
const unwrap = <T>(response: { data?: T & { data?: T } }): T => {
  const d = response.data
  if (d && typeof d === "object" && "data" in d && d.data !== undefined) {
    return d.data as T
  }
  return (d ?? {}) as T
}

interface PriceObservationsApiResponse {
  product: Record<string, unknown> | null
  trends: Array<{ date: string; retailer: string | null; price: number }>
}

const toEntityFromPg = (item: { id: string; name?: string }): Entity => ({
  id: item.id,
  name: item.name ?? "",
})

const toEntityFromEs = (item: { _id: string; name?: string }): Entity => ({
  id: item._id,
  name: item.name ?? "",
})

const toProduct = (
  item: Record<string, unknown> & { _id?: string }
): Product => {
  const id = (item._id ?? item.id ?? item.product_id) as string
  return {
    id,
    product_id: id,
    product_title: (item.product_title as string) ?? "",
    image_url: (item.image_url as string) ?? "",
    brand: (item.brand as string) ?? "",
    manufacturer: (item.manufacturer as string) ?? "",
    category: (item.category as string) ?? "",
    ean: item.ean as string | undefined,
  }
}

export const productApi = {
  /** Categories filtered by super category via entities ES search (type=category, term=superCategory). */
  searchCategoriesBySuperCategory: async (
    superCategory: string,
    limit: number = 500
  ): Promise<Entity[]> => {
    const params: Record<string, string | number> = {
      type: "category",
      limit,
    }
    if (superCategory && superCategory !== "all") {
      params.term = superCategory
    }
    const response = await apiClient.get<EntitiesApiResponse>(
      "/entities/es/search",
      { params }
    )
    const payload = unwrap<EntitiesApiResponse>(response)
    const items = payload.items ?? []
    return items.map(toEntityFromEs)
  },

  listBrands: async (limit: number = 500): Promise<Entity[]> => {
    const response = await apiClient.get<ListApiResponse>("/brands/pg/list", {
      params: { limit },
    })
    const payload = unwrap<ListApiResponse>(response)
    const items = payload.items ?? []
    return items.map(toEntityFromPg)
  },

  listManufacturers: async (limit: number = 500): Promise<Entity[]> => {
    const response = await apiClient.get<ListApiResponse>(
      "/manufacturers/pg/list",
      { params: { limit } }
    )
    const payload = unwrap<ListApiResponse>(response)
    const items = payload.items ?? []
    return items.map(toEntityFromPg)
  },

  searchProducts: async (params: {
    category?: string
    brand?: string
    manufacturer?: string
    product_title?: string
    sortBy?: string
    sortOrder?: string
    page?: number
    limit?: number
  }): Promise<{ items: Product[]; total: number; meta?: PaginationMeta }> => {
    const cleanParams: Record<string, string | number> = {}
    const isAll = (v: string | undefined) => !v || v === "all" || v === "Any"
    if (params.category && !isAll(params.category)) {
      cleanParams.category = params.category
    }
    if (params.brand && !isAll(params.brand)) {
      cleanParams.brand = params.brand
    }
    if (params.manufacturer && !isAll(params.manufacturer)) {
      cleanParams.manufacturer = params.manufacturer
    }
    if (params.product_title) {
      cleanParams.product_title = params.product_title
    }
    if (params.sortBy) {
      cleanParams.sortBy = params.sortBy
    }
    if (params.sortOrder) {
      cleanParams.sortOrder = params.sortOrder
    }
    if (params.page != null) {
      cleanParams.page = params.page
    }
    if (params.limit != null) {
      cleanParams.limit = params.limit
    }

    const response = await apiClient.get<ProductsApiResponse>(
      "/products/es/search-by-attr",
      { params: cleanParams }
    )
    const payload = unwrap<ProductsApiResponse>(response)
    const items = (payload.items ?? []).map(toProduct)
    const total = payload.meta?.total ?? payload.total ?? 0
    return { items, total, meta: payload.meta }
  },

  getPriceObservations: async (productId: string): Promise<ProductDetail> => {
    const response = await apiClient.get<PriceObservationsApiResponse>(
      "/price-observations/search-by-product-id",
      { params: { product_id: productId } }
    )
    const payload = unwrap<PriceObservationsApiResponse>(response)
    const productData = payload.product
    const trends = payload.trends ?? []
    if (!productData) {
      throw new Error("Product not found")
    }
    const product = toProduct({
      ...productData,
      _id: (productData as Record<string, unknown>).product_id as string,
    })
    const trend: PriceObservation[] = trends.map(row => ({
      date: row.date,
      retailer: row.retailer ?? "",
      price: Number(row.price),
    }))
    return { product, trend }
  },
}
