import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="2 December 2026">
      <p>
        BooHood is a hackathon project for Kiroween 2026, run by Juan Carlos Pérez (contact:{" "}
        <a href="mailto:perezpardojc@gmail.com">perezpardojc@gmail.com</a>). This page explains what
        the app stores and why.
      </p>

      <h2>What we store</h2>
      <ul>
        <li>Your email address and display name, to identify your account.</li>
        <li>A password hash if you sign up with email. We never store your password itself.</li>
        <li>If you sign in with Google: your Google account ID, email address and name. We do not request or store your photo, contacts or any other Google data.</li>
        <li>The neighborhoods you join and the recipes you publish.</li>
        <li>Your Magic Shield (allergies, intolerances and dietary preferences), if you choose to set one.</li>
        <li>A session cookie that keeps you signed in. We use no tracking or advertising cookies.</li>
        <li>Anonymous, cookie-free page statistics from Vercel Web Analytics (pages visited, country, device type, referrer). They contain no account data, and invitation codes are removed from links before they are counted.</li>
      </ul>

      <h2>Who can see it</h2>
      <ul>
        <li>Your Magic Shield is visible only to you. It is never shown to neighbors, published, or written to logs. Warnings are calculated on the server for you alone.</li>
        <li>Members of a neighborhood see the recipes published there and the author&apos;s display name.</li>
        <li>People outside a neighborhood cannot see anything in it.</li>
      </ul>

      <h2>Where it is stored</h2>
      <p>
        The app runs on Vercel, and the database is a Neon PostgreSQL database in Frankfurt (EU).
        These providers process the data only to run the service. We do not sell or share your data.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>You can clear your Magic Shield at any time on the Profile page.</li>
        <li>To delete your account and all its data, email us and we will remove it within 30 days.</li>
        <li>You can revoke BooHood&apos;s access to your Google account at <a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a>.</li>
      </ul>

      <h2>Food safety</h2>
      <p>
        BooHood shows what cooks declare about their recipes. It does not certify that any food is
        safe. Always check ingredients and cross-contact with the person who prepared the food.
      </p>
    </LegalPage>
  );
}
