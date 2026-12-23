import { apiRequestWithAdapter } from "./api-client";
import { DEV_GARMENT_FITS, previewFittingRecommendation } from "./dev-adapter";
import type {
  FittingRecommendationRequest,
  FittingRecommendationResponse,
  GarmentFitProfile,
  TryOnEngineStatus,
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

  getTryOnEngine() {
    return apiRequestWithAdapter<TryOnEngineStatus>(
      "/fitting/try-on-engine",
      { method: "GET", timeoutMs: 8000 },
      () => ({
        ready: false,
        loading: false,
        device: "offline",
        cuda: false,
        message:
          "Local FASHN VTON v1.5 is unavailable in preview mode. Start Express and tryon-service to generate a real try-on image.",
      }),
    );
  },

  /**
   * Self-hosted FASHN VTON v1.5. Never produces fake AI-generated imagery.
   */
  requestVirtualTryOn(payload: { productId: string; variantId?: string; personPhoto: File; consent: boolean }) {
    const body = new FormData();
    body.append("productId", payload.productId);
    if (payload.variantId) body.append("variantId", payload.variantId);
    body.append("personPhoto", payload.personPhoto);
    body.append("consent", payload.consent ? "true" : "false");
    return apiRequestWithAdapter<VirtualTryOnStatus>(
      "/fitting/virtual-try-on",
      { method: "POST", body, timeoutMs: 30000 },
      () => ({
        status: "integration_pending",
        provider: "FASHN VTON v1.5",
        message:
          "Local FASHN VTON is ready for the Express backend. No synthetic preview image is generated in local adapter mode.",
      }),
    );
  },

  getVirtualTryOn(jobId: string) {
    return apiRequestWithAdapter<VirtualTryOnStatus>(
      `/fitting/virtual-try-on/${encodeURIComponent(jobId)}`,
      { method: "GET", timeoutMs: 8000 },
      () => ({
        jobId,
        status: "integration_pending",
        provider: "FASHN VTON v1.5",
        message: "Preview adapter does not poll a live try-on job.",
      }),
    );
  },
};
