import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypes from "eslint-config-next/typescript";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([...nextVitals, ...nextTypes, globalIgnores([".next/**", "next-env.d.ts"])]);
