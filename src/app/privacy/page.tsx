import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  return { title: locale === "es" ? "Política de privacidad" : "Privacy policy" };
}

const MAIL = <a href="mailto:perezpardojc@gmail.com">perezpardojc@gmail.com</a>;
const GOOGLE = <a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a>;

export default async function PrivacyPage() {
  const { locale } = await getI18n();
  return locale === "es" ? <Es /> : <En />;
}

function En() {
  return (
    <LegalPage title="Privacy policy" updated="2 December 2026" locale="en">
      <p>
        BooHood is a hackathon project for Kiroween 2026, run by Juan Carlos Pérez (contact: {MAIL}). This
        page explains what the app stores and why.
      </p>

      <h2>What we store</h2>
      <ul>
        <li>Your email address and display name, to identify your account.</li>
        <li>A password hash if you sign up with email. We never store your password itself.</li>
        <li>If you sign in with Google: your Google account ID, email address and name. We do not request or store your photo, contacts or any other Google data.</li>
        <li>The neighborhoods you join and the recipes you publish.</li>
        <li>Your Magic Shield (allergies, intolerances and dietary preferences), if you choose to set one.</li>
        <li>Suggestions you send through the suggestion box: the message, its type, the page you came from and, only if you give it, an email address for a reply. Only the app owner can read them.</li>
        <li>A session cookie that keeps you signed in, and a language cookie that remembers English or Spanish. We use no tracking or advertising cookies.</li>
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
        The app runs on Vercel, and the database is a Neon PostgreSQL database in Frankfurt (EU). These
        providers process the data only to run the service. We do not sell or share your data.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>You can clear your Magic Shield at any time on the Profile page.</li>
        <li>To delete your account and all its data, email us and we will remove it within 30 days.</li>
        <li>You can revoke BooHood&apos;s access to your Google account at {GOOGLE}.</li>
      </ul>

      <h2>Food safety</h2>
      <p>
        BooHood shows what cooks declare about their recipes. It does not certify that any food is safe.
        Always check ingredients and cross-contact with the person who prepared the food.
      </p>
    </LegalPage>
  );
}

function Es() {
  return (
    <LegalPage title="Política de privacidad" updated="2 de diciembre de 2026" locale="es">
      <p>
        BooHood es un proyecto para el hackathon Kiroween 2026, gestionado por Juan Carlos Pérez (contacto:{" "}
        {MAIL}). Esta página explica qué datos guarda la app y para qué.
      </p>

      <h2>Qué guardamos</h2>
      <ul>
        <li>Tu correo electrónico y tu nombre, para identificar tu cuenta.</li>
        <li>Un hash de tu contraseña si te registras con correo. Nunca guardamos la contraseña en sí.</li>
        <li>Si entras con Google: el identificador de tu cuenta de Google, tu correo y tu nombre. No pedimos ni guardamos tu foto, tus contactos ni ningún otro dato de Google.</li>
        <li>Los barrios a los que te unes y las recetas que publicas.</li>
        <li>Tu Escudo Mágico (alergias, intolerancias y preferencias alimentarias), si decides activarlo.</li>
        <li>Las sugerencias que envías por el buzón: el mensaje, su tipo, la página desde la que llegaste y, solo si nos lo das, un correo para responderte. Solo las lee el responsable de la app.</li>
        <li>Una cookie de sesión para mantenerte dentro y una cookie de idioma que recuerda si prefieres castellano o inglés. No usamos cookies de seguimiento ni de publicidad.</li>
        <li>Estadísticas anónimas de visitas, sin cookies, de Vercel Web Analytics (páginas visitadas, país, tipo de dispositivo y página de origen). No contienen datos de tu cuenta, y los códigos de invitación se eliminan de los enlaces antes de contarlos.</li>
      </ul>

      <h2>Quién puede verlo</h2>
      <ul>
        <li>Tu Escudo Mágico solo lo ves tú. Nunca se muestra a tus vecinos, no se publica y no se escribe en los registros. Los avisos se calculan en el servidor solo para ti.</li>
        <li>Los vecinos de un barrio ven las recetas publicadas en él y el nombre de quien las publicó.</li>
        <li>Quien no pertenece a un barrio no puede ver nada de él.</li>
      </ul>

      <h2>Dónde se guarda</h2>
      <p>
        La app funciona en Vercel, y la base de datos es una base PostgreSQL de Neon en Fráncfort (UE).
        Estos proveedores tratan los datos solo para prestar el servicio. No vendemos ni compartimos tus datos.
      </p>

      <h2>Tus opciones</h2>
      <ul>
        <li>Puedes vaciar tu Escudo Mágico cuando quieras desde la página Perfil.</li>
        <li>Para borrar tu cuenta y todos sus datos, escríbenos y la eliminaremos en un plazo de 30 días.</li>
        <li>Puedes retirar el acceso de BooHood a tu cuenta de Google en {GOOGLE}.</li>
      </ul>

      <h2>Seguridad alimentaria</h2>
      <p>
        BooHood muestra lo que declaran quienes cocinan sobre sus recetas. No certifica que ningún alimento
        sea seguro. Comprueba siempre los ingredientes y la contaminación cruzada con quien preparó la comida.
      </p>
    </LegalPage>
  );
}
