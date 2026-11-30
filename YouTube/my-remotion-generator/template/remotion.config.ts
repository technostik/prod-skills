import {Config} from "@remotion/cli/config";

Config.setOverwriteOutput(true);
Config.overrideWebpackConfig((current) => {
  return {
    ...current,
    resolve: {
      ...current.resolve,
      // Le kit est un lien vers ~/Content/remotion/shared/kit.
      // false : Node résout `remotion` depuis le projet, pas depuis le kit.
      symlinks: false,
      // Node.js built-ins used only in calculateMetadata (Node.js runtime).
      // In browser bundle (Studio), replace with empty modules to avoid webpack errors.
      fallback: {
        ...current.resolve?.fallback,
        fs: false,
        path: false,
      },
    },
  };
});
