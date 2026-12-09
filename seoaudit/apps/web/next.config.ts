import type { NextConfig } from "next";
import { withContentCollections } from "@content-collections/next";

const nextConfig: NextConfig = {
  transpilePackages: ["@seo-optimizer/crawler", "@seo-optimizer/ui"],
  serverExternalPackages: [
    "playwright",
    "cheerio",
    "@google/genai",
    "mongodb",
    "mongoose",
    "@aws-sdk/client-dynamodb",
    "@aws-sdk/lib-dynamodb",
  ],
};

// Genera las colecciones de content/ (MDX) antes de compilar y las vigila en `next dev`
export default withContentCollections(nextConfig);
