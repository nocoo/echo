import { Building2, Globe2, type LucideIcon, Map as MapIcon, Radio } from "@nocoo/basalt/icons";

import { providerAccent } from "../../lib/visual";

const PROVIDER_ICONS: Record<string, LucideIcon> = {
  ip2region: MapIcon,
  iplocate: Globe2,
  "ip-location-db": Building2,
  circl: Radio,
};

export function ProviderIcon({ provider, size = "md" }: { provider: string; size?: "sm" | "md" }) {
  const accent = providerAccent(provider);
  const Icon = PROVIDER_ICONS[provider] ?? Globe2;
  const box = size === "sm" ? "size-6 rounded-basalt-sm" : "size-8 rounded-basalt-md";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${box} ${accent.surface} text-basalt-foreground`}
    >
      <Icon
        className={size === "sm" ? "size-basalt-icon" : "size-basalt-icon-lg"}
        strokeWidth={1.5}
        aria-hidden="true"
      />
    </span>
  );
}
