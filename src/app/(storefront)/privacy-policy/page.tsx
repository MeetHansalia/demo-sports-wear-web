import React from "react";
import type { Metadata } from "next";
import { PolicyLayout } from "@/components/common/PolicyLayout";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      sections={[
        {
          heading: "1. Information We Collect",
          body: "When you place an order, create a member profile, or use the AI Size Assistant, WE FIVE collects contact details, shipping addresses, order history, and optional body measurements strictly to fulfill orders and personalize fit guidance.",
        },
        {
          heading: "2. How Your Data Is Used",
          body: "We process personal data through our Express.js and MySQL backend to deliver orders, provide sizing recommendations, send drop invitations you opt into, and maintain account security. We never sell personal information to third-party advertisers.",
        },
        {
          heading: "3. Payment Security",
          body: "Live payments are routed through certified payment gateways such as Razorpay. WE FIVE never stores raw credit or debit card numbers on its servers. During local demo mode, real card data is never collected.",
        },
        {
          heading: "4. Optional Fit Photos",
          body: "Optional photo-based measurement estimates and local FASHN VTON v1.5 virtual try-on process images on the WE FIVE servers. Try-on photos are never stored inside public browser storage.",
        },
        {
          heading: "5. Your Rights",
          body: "You may inspect, update, export, or request deletion of your profile and measurement records at any time through your Account Portal or by emailing care@wefivesportswear.com.",
        },
      ]}
    />
  );
}
