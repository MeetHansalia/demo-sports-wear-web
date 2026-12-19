import { apiRequestWithAdapter } from "./api-client";
import { DEV_GARMENT_FITS, previewFittingRecommendation } from "./dev-adapter";
import type {
  FittingRecommendationRequest,
  FittingRecommendationResponse,
  GarmentFitProfile,
  VirtualTryOnStatus,
} from "@/types/api";

export const fittingService = {
  getSupportedGarments() {
    return apiRequestWithAdapter<GarmentFitProfile[]>(
      "/fitting/garments",
      { method: "GET" },
      () => DEV_GARMENT_FITS,
    );
  },

  getGarmentFitProfile(productId: string) {
    return apiRequestWithAdapter<GarmentFitProfile | null>(
      `/fitting/garments/${encodeURIComponent(productId)}`,
      { method: "GET" },
      () =>
        DEV_GARMENT_FITS.find(
          (g) => g.productId === productId || g.productSlug === productId,
        ) || DEV_GARMENT_FITS[0],
    );
  },

  /**
   * Sends customer measurements to Express backend for server-side fitting math.
   * No fitting equations live inside UI components.
   */
  recommend(payload: FittingRecommendationRequest) {
    return apiRequestWithAdapter<FittingRecommendationResponse>(
      "/fitting/recommend",
      { method: "POST", body: payload },
      () => previewFittingRecommendation(payload),
    );
  },

  /**
   * Optional future body-photo measurement input endpoint.
   * Explicitly returns unavailable/pending instead of fabricating measurements.
   */
  uploadBodyPhotoForEstimate(formData: FormData) {
    return apiRequestWithAdapter<{ status: "pending_backend"; message: string }>(
      "/fitting/photo-estimate",
      { method: "POST", body: formData },
      () => ({
        status: "pending_backend",
        message:
          "Photo-based body measurement extraction requires the Express backend computer-vision service (/api/fitting/photo-estimate). Please continue with manual measurements for now.",
      }),
    );
  },

  /**
   * Integration point for FASHN AI virtual try-on.
   * Never produces fake AI-generated imagery.
   */
  requestVirtualTryOn(payload: { productId: string; variantId?: string }) {
    return apiRequestWithAdapter<VirtualTryOnStatus>(
      "/fitting/virtual-try-on",
      { method: "POST", body: payload },
      () => ({
        status: "integration_pending",
        provider: "FASHN AI",
        message:
          "FASHN AI virtual try-on endpoint is ready for backend webhook connection. No synthetic preview image is generated in local mode.",
      }),
    );
  },
};
