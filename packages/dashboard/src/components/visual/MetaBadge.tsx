import { TagBadge } from "@nocoo/basalt/components/tag-badge";

import type { MetaTone } from "../../lib/visual";

export function MetaBadge({ tone, children }: { tone: MetaTone; children: string }) {
  return (
    <TagBadge name={children} color={tone} title={children} className="max-w-full sm:max-w-72" />
  );
}
