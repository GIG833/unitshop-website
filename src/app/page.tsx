import { Storefront } from "@/components/storefront";
import { isHolidaySeason } from "@/features/storefront/holiday-season";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const { lang } = await searchParams;
  return <Storefront initialLocale={lang === "my" ? "my" : "en"} showHoliday={isHolidaySeason()} />;
}
