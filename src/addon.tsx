import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AddonContext, AddonEnableFunction } from "@wealthfolio/addon-sdk";
import { t } from "./lib/i18n";
import { SteamPage } from "./pages/SteamPage";

const ADDON_ID = "cs2-steam-prices";

// The host mounts the route component itself, without the addon context, so keep it here.
let addonCtx: AddonContext | undefined;

const AddonRoute = () => (
  <QueryClientProvider client={addonCtx!.api.query.getClient() as QueryClient}>
    <SteamPage ctx={addonCtx!} />
  </QueryClientProvider>
);

// Nothing runs on its own: prices are fetched only when a button on the addon page is clicked.
const enable: AddonEnableFunction = (ctx) => {
  addonCtx = ctx;
  ctx.router.add({ id: ADDON_ID, path: `/addons/${ADDON_ID}`, component: AddonRoute });
  const sidebar = ctx.sidebar.addItem({
    id: ADDON_ID,
    label: t("addon.title"),
    icon: "package",
    route: `/addons/${ADDON_ID}`,
    order: 110,
  });

  ctx.onDisable(() => {
    sidebar.remove();
    addonCtx = undefined;
  });
};

export default enable;
