import { resolve } from "node:path";
import { defineConfig, esmExternalRequirePlugin } from "vite";

// ES: external react and all its subpaths (including react/jsx-runtime, react/jsx-dev-runtime)
// to avoid Rolldown from inline React 18 CJS jsx-runtime into the library and produce runtime require("react")
const esExternal = [
  /^react(?:\/.*)?$/,
  /^react-dom(?:\/.*)?$/,
  /^scheduler(?:\/.*)?$/,
];

// UMD: only external top level react / react-dom, just inline jsx-runtime
const umdExternal = [/^react$/, /^react-dom$/, /^scheduler$/];

export default defineConfig(({ mode }) => {
  const isUmd = mode === "umd";
  const external = isUmd ? umdExternal : esExternal;

  return {
    define: {
      // inline jsx-runtime contains process.env.NODE_ENV, must replace with literal
      "process.env.NODE_ENV": JSON.stringify("production"),
    },
    plugins: [esmExternalRequirePlugin({ external })],
    build: {
      // first build (es): emptyOutDir = true, second build (umd): emptyOutDir = false
      emptyOutDir: !isUmd,
      target: "es2020",
      lib: {
        entry: resolve(import.meta.dirname, "./src/components/index.ts"),
        name: "RuiNext",
        formats: [isUmd ? "umd" : "es"],
        fileName: (format: string) => `rui-next.${format}.js`,
        cssFileName: "rui-next",
      },
      rolldownOptions: {
        // external,
        preserveEntrySignatures: "strict",
        // make sure to externalize deps that shouldn't be bundled
        // into your library
        output: {
          // Provide global variables to use in the UMD build
          // for externalized deps
          globals: {
            react: "React",
            "react/jsx-runtime": "ReactJSXRuntime",
            "react/jsx-dev-runtime": "ReactJSXDevRuntime",
            "react-dom": "ReactDOM",
            "react-dom/client": "ReactDOM",
            scheduler: "Scheduler",
          },
          exports: "named",
        },
      },
    },
    css: {
      preprocessorOptions: {
        less: {
          // Inline JavaScript should be enabled.
          javascriptEnabled: true,
        },
      },
    },
  };
});
