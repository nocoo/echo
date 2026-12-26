import {
  Button,
  DescriptionList,
  Field,
  Input,
  LayerCard,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@nocoo/basalt";
import { Banner } from "@nocoo/basalt/components/banner";
import { PageHeader } from "@nocoo/basalt/components/page-header";
import { useMemo, useState } from "react";

import { describeNetwork } from "../../lib/ip-math";
import { PrefixTable } from "./PrefixTable";
import { buildIpView, buildPrefixRows, evaluateContainment, parseNetworkInput } from "./use-tools";

const NETWORK_TINTS = [
  "border-basalt-chart-1",
  "border-basalt-chart-2",
  "border-basalt-chart-3",
  "border-basalt-chart-4",
  "border-basalt-chart-5",
];

export default function ToolsPage() {
  const [network, setNetwork] = useState("");
  const [target, setTarget] = useState("");
  const [radixAddress, setRadixAddress] = useState("");

  const input = useMemo(() => parseNetworkInput(network), [network]);
  const address = input.address ?? "";
  const prefixRows = useMemo(() => buildPrefixRows(address), [address]);
  const ipView = useMemo(() => buildIpView(radixAddress), [radixAddress]);
  const cidrText = input.prefix === null ? address : `${address}/${input.prefix}`;
  const containment = useMemo(() => evaluateContainment(cidrText, target), [cidrText, target]);
  const described =
    input.address !== null && input.prefix !== null
      ? describeNetwork(input.address, input.prefix)
      : null;

  const networkCards = described
    ? [
        { label: "网络地址", value: described.network },
        { label: "广播地址", value: described.broadcast },
        { label: "首个主机", value: described.firstHost },
        { label: "末个主机", value: described.lastHost },
        { label: "可用主机", value: described.usableHosts.toLocaleString() },
      ]
    : [];

  return (
    <div className="space-y-basalt-layout-lg">
      <PageHeader title="IP 工具" description="掩码换算、网段计算、包含判断与进制视图。" />

      <LayerCard>
        <Field
          label="地址或 CIDR"
          htmlFor="tools-network"
          hint="例如 192.168.1.130 或 192.168.1.130/24"
          error={
            network.trim().length > 0 && input.address === null
              ? "请输入有效的 IPv4 地址"
              : undefined
          }
        >
          <Input
            id="tools-network"
            value={network}
            placeholder="192.168.1.130/24"
            onChange={(event) => setNetwork(event.target.value)}
          />
        </Field>
      </LayerCard>

      <Tabs defaultValue="network">
        <TabsList>
          <TabsTrigger value="network">网段</TabsTrigger>
          <TabsTrigger value="prefix">前缀表</TabsTrigger>
          <TabsTrigger value="containment">包含判断</TabsTrigger>
          <TabsTrigger value="radix">进制视图</TabsTrigger>
        </TabsList>

        <TabsContent value="network">
          <LayerCard>
            {networkCards.length > 0 ? (
              <DescriptionList columns={2}>
                {networkCards.map((card, index) => (
                  <DescriptionList.Item
                    key={card.label}
                    term={card.label}
                    className={`border-l-2 pl-basalt-space-lg ${
                      NETWORK_TINTS[index % NETWORK_TINTS.length]
                    }`}
                  >
                    <span className="font-mono text-basalt-sm tabular-nums text-basalt-foreground">
                      {card.value}
                    </span>
                  </DescriptionList.Item>
                ))}
              </DescriptionList>
            ) : (
              <LayerCard.Empty
                title="未输入带前缀的 CIDR"
                description="输入带前缀的 CIDR 后显示网段、广播与可用主机。"
              />
            )}
          </LayerCard>
        </TabsContent>

        <TabsContent value="prefix">
          <div className="space-y-basalt-layout">
            {prefixRows.error ? (
              <Banner tone="danger" role="alert" description={prefixRows.error} />
            ) : null}
            <PrefixTable rows={prefixRows.rows} activePrefix={input.prefix} />
          </div>
        </TabsContent>

        <TabsContent value="containment">
          <LayerCard>
            <div className="space-y-basalt-layout">
              <Field label="被检查的地址" htmlFor="tools-target" hint="网段取自上方的地址或 CIDR">
                <Input
                  id="tools-target"
                  value={target}
                  placeholder="192.168.1.140"
                  onChange={(event) => setTarget(event.target.value)}
                />
              </Field>
              <p className="text-basalt-sm">
                {containment.error ? (
                  <span className="text-basalt-danger">{containment.error}</span>
                ) : containment.contains === null ? (
                  <span className="text-basalt-muted-foreground">输入地址后显示结果</span>
                ) : containment.contains ? (
                  <span className="text-basalt-success">该地址在网段内</span>
                ) : (
                  <span className="text-basalt-danger">该地址不在网段内</span>
                )}
              </p>
            </div>
          </LayerCard>
        </TabsContent>

        <TabsContent value="radix">
          <LayerCard>
            <div className="space-y-basalt-layout">
              <Field label="地址" htmlFor="tools-radix" hint="IPv4 与 IPv6 均支持">
                <Input
                  id="tools-radix"
                  value={radixAddress}
                  placeholder="2001:db8::1"
                  onChange={(event) => setRadixAddress(event.target.value)}
                />
              </Field>
              {ipView.error ? (
                <p className="text-basalt-sm text-basalt-danger">{ipView.error}</p>
              ) : null}
              <dl className="space-y-basalt-layout-sm">
                <div>
                  <dt className="text-basalt-xs text-basalt-muted-foreground">二进制</dt>
                  <dd className="break-all font-mono text-basalt-xs">{ipView.binary || "—"}</dd>
                </div>
                <div>
                  <dt className="text-basalt-xs text-basalt-muted-foreground">十六进制</dt>
                  <dd className="break-all font-mono text-basalt-xs">{ipView.hex || "—"}</dd>
                </div>
                {ipView.expanded ? (
                  <div>
                    <dt className="text-basalt-xs text-basalt-muted-foreground">IPv6 展开</dt>
                    <dd className="break-all font-mono text-basalt-xs">{ipView.expanded}</dd>
                  </div>
                ) : null}
                {ipView.compressed ? (
                  <div>
                    <dt className="text-basalt-xs text-basalt-muted-foreground">IPv6 压缩</dt>
                    <dd className="break-all font-mono text-basalt-xs">{ipView.compressed}</dd>
                  </div>
                ) : null}
              </dl>
              <Button
                variant="ghost"
                size="sm"
                disabled={!ipView.compressed}
                onClick={() => setNetwork(ipView.compressed ?? network)}
              >
                应用规范化结果
              </Button>
            </div>
          </LayerCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
