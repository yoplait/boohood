import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service" updated="2 December 2026">
      <p>
        BooHood is a free demonstration app built for the Kiroween 2026 hackathon. By using it you
        accept these terms. Contact: <a href="mailto:perezpardojc@gmail.com">perezpardojc@gmail.com</a>.
      </p>

      <h2>The service</h2>
      <ul>
        <li>BooHood is provided free of charge, as is, without guarantees of availability.</li>
        <li>It may change or be shut down after the hackathon. Demo data may be reset at any time.</li>
      </ul>

      <h2>Allergen information is not a safety guarantee</h2>
      <p>
        Recipe allergen and cross-contact information is declared by the people who publish the
        recipes. BooHood compares it with your Magic Shield, but it cannot verify it and never
        certifies that a dish is safe. No warning does not mean a dish is safe. Always check with the
        cook, especially for serious allergies.
      </p>

      <h2>Your content</h2>
      <ul>
        <li>You are responsible for the recipes you publish, including their allergen declarations.</li>
        <li>Publish only content you have the right to share. Do not publish other people&apos;s personal or health data.</li>
        <li>Neighborhood admins may remove members and invitations.</li>
      </ul>

      <h2>Accounts</h2>
      <ul>
        <li>Keep your sign-in details private. Invitation links grant access to a neighborhood, so share them only with neighbors.</li>
        <li>We may suspend accounts that misuse the service.</li>
      </ul>

      <h2>Privacy</h2>
      <p>
        How we handle your data is described in the <a href="/privacy">privacy policy</a>.
      </p>
    </LegalPage>
  );
}
