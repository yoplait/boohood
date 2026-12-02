import { Cauldron } from "@/components/Cauldron";
import { getI18n } from "@/i18n/server";

export default async function Loading() {
  const { t } = await getI18n();
  return <Cauldron label={t.loading} />;
}
