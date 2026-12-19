import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy | Smart Waste",
  description: "How Smart Waste collects, uses and protects your information.",
};

const sections = [
  {
    heading: "Information we collect",
    body: [
      "When you create an account, we collect your full name, email address, phone number and password. Your password is stored in a protected, hashed form and is never visible to us.",
      "When you request a pickup, we collect your pickup address, area, preferred date and time, instructions, and any waste photos you choose to upload.",
      "When a collection is completed, we record the collected weights, collection notes, recycling results and payment records such as the transaction ID, amount and status.",
    ],
  },
  {
    heading: "How we use your information",
    body: [
      "We use your information to create and manage your account, process and schedule your pickups, calculate fees, confirm payments, record recycling results and send you notifications about your requests.",
      "We do not sell your personal information.",
    ],
  },
  {
    heading: "Who can see your information",
    body: [
      "Our administrators can see all requests and customer details. The operator assigned to your request can see your name, pickup address, phone number and request details so they can complete the collection.",
      "Other customers cannot see your information.",
    ],
  },
  {
    heading: "Services we use",
    body: [
      "Payments are processed by our payment gateway. We do not store your card or mobile wallet details. We keep only the transaction record.",
      "Images you upload are stored with an image hosting service. If you sign in with Google, Google shares your name and email with us. Messages you send to the AI assistant are processed by an AI service to produce a reply, so please do not share sensitive personal details in the chat.",
    ],
  },
  {
    heading: "How we protect your information",
    body: [
      "Access to private pages and data is limited by role, and every request is checked on our server. No system is perfectly secure, but we take reasonable steps to protect your information.",
    ],
  },
  {
    heading: "Your choices",
    body: [
      "You can view and update your name, phone number and profile photo from your profile page. To ask about your data or request changes to it, contact us using the details in the footer.",
    ],
  },
  {
    heading: "Changes to this policy",
    body: [
      "We may update this policy from time to time. The date at the top shows when it was last changed.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 19, 2026"
      intro="This policy explains what information Smart Waste collects, why we collect it and how it is used."
      sections={sections}
    />
  );
}