import { createApp } from "./app.js";

const app = createApp();
export default app; // Vercel serves the exported app

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => console.log(`Core API on http://localhost:${port}`));
}
