import { mount } from "svelte";
import App from "./App.svelte";

const app = mount(App, {
  target: document.querySelector("#navbarNav > div > ul > li > .header-action-group > .btn-group")!,
});

export default app;
