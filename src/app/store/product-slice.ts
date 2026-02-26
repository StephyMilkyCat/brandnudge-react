import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit"
import {
  productApi,
  Entity,
  Product,
  ProductDetail,
  PaginationMeta,
} from "../services/product-api"

interface ProductState {
  categories: Entity[]
  brands: Entity[]
  manufacturers: Entity[]
  products: Product[]
  productsTotal: number
  productsMeta: PaginationMeta | null
  productDetail: ProductDetail | null
  loading: boolean
  error: string | null
  searchParams: {
    superCategory: string
    category: string
    brand: string
    manufacturer: string
    keyword: string
    sortOrder: string
  }
}

const initialState: ProductState = {
  categories: [],
  brands: [],
  manufacturers: [],
  products: [],
  productsTotal: 0,
  productsMeta: null,
  productDetail: null,
  loading: false,
  error: null,
  searchParams: {
    superCategory: "all",
    category: "all",
    brand: "all",
    manufacturer: "all",
    keyword: "",
    sortOrder: "asc",
  },
}

export const fetchCategories = createAsyncThunk(
  "products/fetchCategories",
  async ({ superCategory }: { superCategory: string }) =>
    productApi.searchCategoriesBySuperCategory(superCategory, 500)
)

export const fetchBrands = createAsyncThunk("products/fetchBrands", async () =>
  productApi.listBrands(500)
)

export const fetchManufacturers = createAsyncThunk(
  "products/fetchManufacturers",
  async () => productApi.listManufacturers(500)
)

export const searchProducts = createAsyncThunk(
  "products/searchProducts",
  async (params: {
    category?: string
    brand?: string
    manufacturer?: string
    product_title?: string
    sortOrder?: string
    page?: number
    limit?: number
  }) =>
    productApi.searchProducts({
      ...params,
      sortBy: "product_title",
    })
)

export const fetchProductDetail = createAsyncThunk(
  "products/fetchProductDetail",
  async (productId: string) => productApi.getPriceObservations(productId)
)

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    updateSearchParams: (
      state,
      action: PayloadAction<Partial<ProductState["searchParams"]>>
    ) => {
      state.searchParams = { ...state.searchParams, ...action.payload }
    },
    clearProducts: state => {
      state.products = []
    },
    clearProductDetail: state => {
      state.productDetail = null
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchCategories.pending, state => {
        state.loading = true
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false
        state.categories = action.payload
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch categories"
      })
      .addCase(fetchBrands.fulfilled, (state, action) => {
        state.brands = action.payload
      })
      .addCase(fetchManufacturers.fulfilled, (state, action) => {
        state.manufacturers = action.payload
      })
      .addCase(searchProducts.pending, state => {
        state.loading = true
      })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.loading = false
        state.products = action.payload.items
        state.productsTotal = action.payload.total
        state.productsMeta = action.payload.meta ?? null
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to search products"
      })
      .addCase(fetchProductDetail.pending, state => {
        state.loading = true
      })
      .addCase(fetchProductDetail.fulfilled, (state, action) => {
        state.loading = false
        state.productDetail = action.payload
      })
      .addCase(fetchProductDetail.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || "Failed to fetch product detail"
      })
  },
})

export const { updateSearchParams, clearProducts, clearProductDetail } =
  productSlice.actions
export default productSlice.reducer
