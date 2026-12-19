import React from "react";
import type { Metadata } from "next";
import { PolicyLayout } from "@/components/common/PolicyLayout";

export const metadata: Metadata = { title: "Return Policy" };

export default function ReturnPolicyPage() {
  return (
    <PolicyLayout
      title="Return & Exchange Policy"
      sections={[
        {
          heading: "1. 30-Day Window",
          body: "Unworn, unwashed WE FIVE garments with original hangtags and cotton garment dust bags intact may be returned or exchanged within 30 days of delivery.",
        },
        {
          heading: "2. Complimentary Size Exchanges",
          body: "First-time size exchanges are complimentary and dispatched via priority courier upon pickup confirmation. Initiate yours at /returns.",
        },
        {
          heading: "3. Refund Processing",
          body: "Approved refunds are credited to the original payment method within 5–7 business days after studio quality inspection. COD refunds are transferred via UPI or NEFT.",
        },
        {
          heading: "4. Non-Returnable Items",
          body: "For hygiene protection, opened intimate base layers, marked final-archive items, and items displaying signs of wear, fragrance, or washing cannot be accepted for return.",
        },
      ]}
    />
  );
}
