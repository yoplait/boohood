import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  return { title: locale === "es" ? "Condiciones de uso" : "Terms of service" };
}

const MAIL = <a href="mailto:perezpardojc@gmail.com">perezpardojc@gmail.com</a>;

export default async function TermsPage() {
  const { locale } = await getI18n();
  return locale === "es" ? <Es /> : <En />;
}

function En() {
  return (
    <LegalPage title="Terms of service" updated="2 December 2026" locale="en">
      <p>
        BooHood is a free demonstration app built for the Kiroween 2026 hackathon. By using it you accept
        these terms. Contact: {MAIL}.
      </p>

      <h2>The service</h2>
      <ul>
        <li>BooHood is provided free of charge, as is, without guarantees of availability.</li>
        <li>It may change or be shut down after the hackathon. Demo data may be reset at any time.</li>
      </ul>

      <h2>Allergen information is not a safety guarantee</h2>
      <p>
        Recipe allergen and cross-contact information is declared by the people who publish the recipes.
        BooHood compares it with your Magic Shield, but it cannot verify it and never certifies that a dish
        is safe. No warning does not mean a dish is safe. Always check with the cook, especially for
        serious allergies.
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
        How we handle your data is described in the <Link href="/privacy">privacy policy</Link>.
      </p>
    </LegalPage>
  );
}

function Es() {
  return (
    <LegalPage title="Condiciones de uso" updated="2 de diciembre de 2026" locale="es">
      <p>
        BooHood es una app de demostración gratuita creada para el hackathon Kiroween 2026. Al usarla
        aceptas estas condiciones. Contacto: {MAIL}.
      </p>

      <h2>El servicio</h2>
      <ul>
        <li>BooHood es gratuito y se ofrece tal cual, sin garantía de disponibilidad.</li>
        <li>Puede cambiar o cerrarse después del hackathon. Los datos de la demo pueden borrarse en cualquier momento.</li>
      </ul>

      <h2>La información de alérgenos no garantiza la seguridad</h2>
      <p>
        La información sobre alérgenos y contaminación cruzada de cada receta la declara quien la
        publica. BooHood la compara con tu Escudo Mágico, pero no puede verificarla y nunca certifica que
        un plato sea seguro. Que no aparezca ningún aviso no significa que un plato sea seguro. Consulta
        siempre con quien cocinó, sobre todo si hay alergias graves.
      </p>

      <h2>Tu contenido</h2>
      <ul>
        <li>Eres responsable de las recetas que publicas, incluida su declaración de alérgenos.</li>
        <li>Publica solo contenido que tengas derecho a compartir. No publiques datos personales ni de salud de otras personas.</li>
        <li>Quien administra un barrio puede expulsar a vecinos y anular invitaciones.</li>
      </ul>

      <h2>Cuentas</h2>
      <ul>
        <li>No compartas tus datos de acceso. Los enlaces de invitación dan acceso a un barrio, así que compártelos solo con tus vecinos.</li>
        <li>Podemos suspender las cuentas que hagan un mal uso del servicio.</li>
      </ul>

      <h2>Privacidad</h2>
      <p>
        Cómo tratamos tus datos se explica en la <Link href="/privacy">política de privacidad</Link>.
      </p>
    </LegalPage>
  );
}
