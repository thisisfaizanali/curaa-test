import { app } from "./app";
import { env } from "./config/env";

app.listen(env.PORT, () => {
  console.log(`[api] http://localhost:${env.PORT}`);
});
