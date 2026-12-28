import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/product-details";
import { publicProduct } from "@/features/catalog/server";
import { localizedText } from "@/features/catalog/data";

type Props = {params:Promise<{id:string}>;searchParams:Promise<{lang?:string}>};
const read = cache(publicProduct);
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata> {
  const {id} = await params;
  const product = await read(id);
  if (!product) return {robots:{index:false}};
  const locale = (await searchParams).lang === "my" ? "my" : "en";
  return {
    title: localizedText(product.name_en,product.name_mm,locale) + " | UNITSHOP",
    description: localizedText(product.description_en,product.description_mm,locale).slice(0,180) || product.name_en,
    alternates:{canonical:"https://unitshopmm.com/products/"+product.id},
    robots:{index:true,follow:true},
  };
}
export default async function ProductPage({params,searchParams}:Props) {
  const {id} = await params;
  const product = await read(id);
  if (!product) notFound();
  return <ProductDetails key={id} id={id} initialProduct={product} initialLocale={(await searchParams).lang === "my" ? "my" : "en"}/>;
}
