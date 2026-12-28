import type {MetadataRoute} from "next";
export default function robots():MetadataRoute.Robots {
  return {rules:{userAgent:"*",allow:"/",disallow:["/admin","/cart","/checkout","/orders/","/my-orders","/api/admin/","/api/orders"]},sitemap:"https://unitshopmm.com/sitemap.xml"};
}
