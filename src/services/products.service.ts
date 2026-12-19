import { apiRequestWithAdapter } from "./api-client";
import {
  DEV_PRODUCTS,
  DEV_REVIEWS,
  getDevFilterOptions,
  queryDevProducts,
} from "./dev-adapter";
import type {
  AvailableFilterOptions,
  GarmentSize,
  Product,
  ProductFiltersState,
  ProductReview,
} from "@/types/api";

export const productsService = {
  async list(filters: ProductFiltersState = {}) {
    const res = await apiRequestWithAdapter<Product[]>(
      "/products",
      {
        method: "GET",
        query: {
          gender: filters.gender,
          category: filters.category,
          collection: filters.collection,
          activity: filters.activity,
          colour: filters.colour,
          size: filters.size,
          fit: filters.fit,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          inStock: filters.inStock ? "true" : undefined,
          badge: filters.badge,
          q: filters.q,
          sort: filters.sort,
          page: filters.page || 1,
          limit: filters.limit || 12,
        },
      },
      () => queryDevProducts(filters).items,
    );

    if (res.__adapterMode === "preview") {
      const q = queryDevProducts(filters);
      return {
        ...res,
        data: q.items,
        meta: {
          page: q.page,
          limit: q.limit,
          total: q.total,
          totalPages: q.totalPages,
        },
      };
    }

    return res;
  },

  getFilters(gender?: string, category?: string) {
    return apiRequestWithAdapter<AvailableFilterOptions>(
      "/products/filters",
      { method: "GET", query: { gender, category } },
      () => getDevFilterOptions(),
    );
  },

  getBySlug(slug: string) {
    return apiRequestWithAdapter<Product | null>(
      `/products/${encodeURIComponent(slug)}`,
      { method: "GET" },
      () => DEV_PRODUCTS.find((p) => p.slug === slug) || null,
    );
  },

  getRelated(slug: string) {
    return apiRequestWithAdapter<Product[]>(
      `/products/${encodeURIComponent(slug)}/related`,
      { method: "GET" },
      () => {
        const base = DEV_PRODUCTS.find((p) => p.slug === slug);
        if (base?.relatedSlugs?.length) {
          return DEV_PRODUCTS.filter((p) => base.relatedSlugs!.includes(p.slug));
        }
        return DEV_PRODUCTS.filter((p) => p.slug !== slug && p.gender === base?.gender).slice(0, 4);
      },
    );
  },

  getCompleteTheLook(slug: string) {
    return apiRequestWithAdapter<Product[]>(
      `/products/${encodeURIComponent(slug)}/complete-the-look`,
      { method: "GET" },
      () => {
        const base = DEV_PRODUCTS.find((p) => p.slug === slug);
        if (base?.completeTheLookSlugs?.length) {
          return DEV_PRODUCTS.filter((p) => base.completeTheLookSlugs!.includes(p.slug));
        }
        return DEV_PRODUCTS.filter((p) => p.slug !== slug).slice(0, 3);
      },
    );
  },

  getReviews(slug: string) {
    return apiRequestWithAdapter<ProductReview[]>(
      `/products/${encodeURIComponent(slug)}/reviews`,
      { method: "GET" },
      () => DEV_REVIEWS[slug] || [],
    );
  },

  submitReview(
    slug: string,
    payload: {
      rating: number;
      title: string;
      comment: string;
      fitFeedback: "Runs Small" | "True to Size" | "Runs Large";
      sizePurchased: GarmentSize;
    },
  ) {
    return apiRequestWithAdapter<ProductReview>(
      `/products/${encodeURIComponent(slug)}/reviews`,
      { method: "POST", body: payload },
      () => ({
        id: `rev-${Date.now()}`,
        author: "Verified Member (Preview)",
        verified: false,
        rating: payload.rating,
        title: payload.title,
        comment: payload.comment,
        sizePurchased: payload.sizePurchased,
        fitFeedback: payload.fitFeedback,
        createdAt: new Date().toISOString().slice(0, 10),
        helpfulCount: 0,
      }),
    );
  },

  searchSuggestions(q: string) {
    return apiRequestWithAdapter<{ products: Product[]; categories: string[] }>(
      "/search",
      { method: "GET", query: { q, limit: 6 } },
      () => {
        const filtered = queryDevProducts({ q, limit: 6 }).items;
        const categories = Array.from(new Set(filtered.map((p) => p.category)));
        return { products: filtered, categories };
      },
    );
  },
};
