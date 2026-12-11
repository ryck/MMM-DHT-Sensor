import { defineConfig } from "eslint/config";
import globals from "globals";
import js from "@eslint/js";

export default defineConfig([
	js.configs.recommended,
	{
		files: ["**/*.js"],
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node,
				Log: "readonly",
				Module: "readonly",
				config: "readonly",
			},
			sourceType: "commonjs",
		},
	},
	{
		files: ["**/*.mjs"],
		languageOptions: {
			ecmaVersion: "latest",
			globals: {
				...globals.node,
			},
			sourceType: "module",
		},
	},
]);
