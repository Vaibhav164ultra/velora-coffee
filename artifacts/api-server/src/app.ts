import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

import path from "path";
import fs from "fs";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

const possibleStaticDirs = [
  path.resolve(process.cwd(), "artifacts/velora-coffee/dist/public"),
  path.resolve(process.cwd(), "dist/public"),
  path.resolve(import.meta.dirname, "../../velora-coffee/dist/public"),
  path.resolve(import.meta.dirname, "../../../velora-coffee/dist/public"),
];

let staticDir = possibleStaticDirs[0];
for (const p of possibleStaticDirs) {
  if (fs.existsSync(p)) {
    staticDir = p;
    break;
  }
}

if (fs.existsSync(staticDir)) {
  app.use(express.static(staticDir));
  app.get(/^(?!\/api).*/, (_req, res, next) => {
    const indexPath = path.join(staticDir, "index.html");
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      next();
    }
  });
}

export default app;
