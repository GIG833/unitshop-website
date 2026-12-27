import { Storefront } from "@/components/storefront";
import { isHolidaySeason } from "@/features/storefront/holiday-season";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ locale?: string }>;
}) {
  const { locale } = await searchParams;
  return <Storefront initialLocale={locale === "my" ? "my" : "en"} showHoliday={isHolidaySeason()} />;
}
