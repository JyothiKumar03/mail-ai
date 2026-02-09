import app from "./app";
import { env } from "./constants/env";
import { connect_mongo } from "./db/mongoose";

const port = env.PORT;

connect_mongo()
  .then(() => {
    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`API listening on port ${port}`);
    });
  })
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error("Failed to connect to MongoDB", error);
    process.exit(1);
  });
