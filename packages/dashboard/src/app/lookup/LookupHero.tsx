import { LayerCard } from "@nocoo/basalt";

import { Flag } from "../../components/visual/Flag";
import { MetaBadge } from "../../components/visual/MetaBadge";
import { MonoIp } from "../../components/visual/MonoIp";
import { heroBadges, isLoopbackOrPrivate } from "../../lib/visual";
import type { LookupViewModel } from "./use-lookup";

export function LookupHero({ model }: { model: LookupViewModel }) {
  const location = model.location;
  const place = [location?.country, location?.province, location?.city]
    .filter((part) => part && part.length > 0)
    .join(" · ");
  const badges = heroBadges(location ?? null);

  return (
    <LayerCard>
      <div className="flex flex-col gap-basalt-layout-sm">
        <div className="flex flex-wrap items-center gap-basalt-space-lg">
          <Flag countryCode={location?.countryCode ?? null} className="text-basalt-3xl" />
          <MonoIp
            value={model.ip}
            className="text-basalt-xl font-semibold tracking-tight break-all text-basalt-foreground sm:text-basalt-3xl"
          />
        </div>

        <p className="text-basalt-sm text-basalt-foreground">{place || "未匹配到地理信息"}</p>

        {isLoopbackOrPrivate(model.ip) ? (
          <p className="text-basalt-xs text-basalt-muted-foreground">
            本地或内网地址：请求方与服务器同机时取到的是回环地址，公网出口请在 echo.nocoo.cloud
            查看。
          </p>
        ) : null}

        {badges.length > 0 ? (
          <div className="flex flex-wrap gap-basalt-space-lg">
            {badges.map((badge) => (
              <MetaBadge key={badge.key} tone={badge.tone}>
                {badge.label}
              </MetaBadge>
            ))}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-basalt-space-lg text-basalt-xs text-basalt-muted-foreground">
          <span className="truncate">来源 {model.source || "—"}</span>
          <MonoIp value={`${model.latencyMs}ms`} className="text-basalt-muted-foreground" />
        </div>
      </div>
    </LayerCard>
  );
}
