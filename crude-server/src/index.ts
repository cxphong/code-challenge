import dotenv from "dotenv";
dotenv.config();

import { buildServer } from "./server.js";

const PORT = Number(process.env.PORT || 3000);

const app = buildServer();
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
