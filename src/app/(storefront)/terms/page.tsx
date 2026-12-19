import React from "react";
import type { Metadata } from "next";
import { PolicyLayout } from "@/components/common/PolicyLayout";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      sections={[
        {
          heading: "1. Acceptance of Terms",
          body: "By browsing or purchasing from WE FIVE Sportswear, you agree to comply with these terms of use, pricing policies, and applicable Indian e-commerce regulations.",
        },
        {
          heading: "2. Product Availability & Pricing",
          body: "All prices are listed in INR inclusive of applicable descriptions. Taxes and shipping are calculated transparently at checkout. Limited archive capsules remain subject to inventory availability.",
        },
        {
          heading: "3. Fitting Guidance Disclaimer",
          body: "Recommendations issued by the AI Size Assistant are based on garment specification tables and user-submitted measurements to support confident ordering. Personal comfort preferences vary.",
        },
        {
          heading: "4. Intellectual Property",
          body: "All original WE FIVE trademarks, typography, garment imagery, editorial photography, and visual systems remain the exclusive property of WE FIVE Sportswear.",
        },
      ]}
    />
  );
}
