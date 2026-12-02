import { Config } from "@remotion/cli/config";

// Les médias sont servis depuis assets/ (photos, audio) : staticFile("product/cutout/x.png")
Config.setPublicDir("./assets");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setConcurrency(4);
Config.setEntryPoint("./src/index.ts");
