// One paid smoke call: npx tsx --conditions=react-server scripts/try-analyze.ts <file.pdf>
import { readFileSync } from "node:fs";
import { loadEnvConfig } from "@next/env";
import { analyzeCv } from "../src/lib/ai/analyze";

loadEnvConfig(process.cwd());
const file = process.argv[2];
if (!file) throw new Error("Usage: tsx scripts/try-analyze.ts <file.pdf>");

analyzeCv({
  pdf: readFileSync(file),
  job: {
    title: "Frontend Developer",
    description: "Membangun dan merawat aplikasi web kasir untuk UMKM.",
    requirements: ["Minimal 2 tahun pengalaman React", "Paham REST API", "Terbiasa Git"],
  },
}).then((result) => console.log(JSON.stringify(result, null, 2)));
