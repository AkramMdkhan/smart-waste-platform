import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms and Conditions | Smart Waste",
  description: "The terms for using the Smart Waste collection and recycling platform.",
};

const sections = [
  {
    heading: "Using the platform",
    body: [
      "By creating an account or requesting a pickup, you agree to these terms. You must give accurate information and keep your login details private.",
      "Public registration creates a customer account. Operator and admin accounts are created only by our administrators.",
    ],
  },
  {
    heading: "Requesting a pickup",
    body: [
      "You can request collection only from the service areas we currently serve, and only for the waste categories we currently accept.",
      "The weight you enter is an estimate used for planning and an estimated fee. We may reject a request, for example if the waste is not accepted or the area is not served, and we will give a reason.",
    ],
  },
  {
    heading: "Prices and fees",
    body: [
      "Each waste category has a price per kilogram. The price saved with your request is the price used for your final fee, even if the category price changes later.",
      "After collection, our operator records the actual weight of each category. The final fee is the sum of each category's actual weight multiplied by its saved price per kilogram. The final fee is calculated by the system and cannot be entered manually.",
    ],
  },
  {
    heading: "Payment",
    body: [
      "You pay the final fee online after collection. A payment counts only after it has been verified with the payment gateway.",
      "If a payment fails or is cancelled, your request is not marked as paid and you can try again.",
    ],
  },
  {
    heading: "Changes and cancellation",
    body: [
      "You can cancel a request while it is waiting for approval, approved or scheduled. Once collection has started, a request cannot be cancelled directly.",
      "We may also cancel or reject a request before collection begins.",
    ],
  },
  {
    heading: "What you must not give us",
    body: [
      "Do not include hazardous, illegal or prohibited items in your waste. We may refuse to collect waste that does not match your request.",
    ],
  },
  {
    heading: "Recycling results",
    body: [
      "After processing, we record how much of each category was recyclable and how much was not. These figures are provided for your information.",
    ],
  },
  {
    heading: "Accounts",
    body: [
      "We may deactivate an account that is misused. Deactivated accounts cannot log in.",
    ],
  },
  {
    heading: "Changes to these terms",
    body: [
      "We may update these terms from time to time. The date at the top shows when they were last changed.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      updated="December 19, 2026"
      intro="Please read these terms before you use Smart Waste. They explain how requests, pricing and payments work."
      sections={sections}
    />
  );
}