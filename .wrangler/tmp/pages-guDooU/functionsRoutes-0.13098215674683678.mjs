import { onRequestOptions as __api_image_gen_js_onRequestOptions } from "C:\\Users\\Hp\\Desktop\\food-waste-rescue-radar\\functions\\api\\image-gen.js"
import { onRequestPost as __api_image_gen_js_onRequestPost } from "C:\\Users\\Hp\\Desktop\\food-waste-rescue-radar\\functions\\api\\image-gen.js"

export const routes = [
    {
      routePath: "/api/image-gen",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_image_gen_js_onRequestOptions],
    },
  {
      routePath: "/api/image-gen",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_image_gen_js_onRequestPost],
    },
  ]