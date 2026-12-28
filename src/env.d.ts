// oxlint's type check cannot read .vue files, so it uses this fallback. vue-tsc uses the real types.
// A wrong path to a .vue file is therefore only reported by the Vite build.
declare module "*.vue" {
  import type { DefineComponent } from "vue";

  const component: DefineComponent;
  export default component;
}
