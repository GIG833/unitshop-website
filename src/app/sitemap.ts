import type {MetadataRoute} from "next";
import {publicCatalog} from "@/features/catalog/server";
export const dynamic = "force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap> {
  const {products} = await publicCatalog();
  return [{url:"https://unitshopmm.com/"}, ...products.map(p=>({url:"https://unitshopmm.com/products/"+p.id}))];
}
