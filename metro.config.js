const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const path = require("path");

const config = getDefaultConfig(__dirname);

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "react-dom") {
    return {
      filePath: path.resolve(__dirname, "shims/react-dom.js"),
      type: "sourceFile",
    };
  }
  if (moduleName === "react-dom/client") {
    return {
      filePath: path.resolve(__dirname, "shims/react-dom-client.js"),
      type: "sourceFile",
    };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./src/app/globals.css" });
