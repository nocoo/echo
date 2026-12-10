# 09 · IP 与 DNS 服务运维

从原 CLAUDE.md 移入的部署资料。只有在发布或运维任务授权范围内执行；测试入口与隔离要求以根手册为准。IP 服务命令的工作目录是 `packages/ip-service/`。



### Components

| Component | Location | Address |
|-----------|----------|---------|
| dns-probe | jp2.nocoo.cloud (Docker) | 74.226.88.37:53/UDP |
| collector | Cloudflare Worker | echo-collector.worker.hexly.ai |
| NS delegation | Cloudflare DNS | `d.echo.nocoo.cloud` → `ns1.echo.nocoo.cloud` |

### dns-probe Maintenance (jp2)

```bash
# SSH access
ssh -p 52722 nocoo@jp2.nocoo.cloud

# Logs
cd ~/echo/packages/dns-probe
docker compose logs -f

# Update code and rebuild
cd ~/echo && git pull
cd packages/dns-probe && docker compose up -d --build

# Restart without rebuild
docker compose restart

# Status check
docker compose ps
```

- Container has `restart: unless-stopped` — survives VPS reboot
- `systemd-resolved` stub listener disabled (`DNSStubListener=no` in `/etc/systemd/resolved.conf`)
- UFW rule: `53/udp ALLOW` (comment: DNS-probe)
- WORKER_URL: `https://echo-collector.worker.hexly.ai`

### collector Worker Maintenance

```bash
# Build & dry-run / deploy (from packages/collector/)
cd packages/collector
bun run build          # cf build -> .cloudflare/output
bun run deploy:check   # cf deploy --prebuilt --dry-run
bun run deploy         # cf deploy --prebuilt

# Tail logs
cf observability tail --worker echo-collector

# KV inspection
cf kv keys list --namespace-id c8b08f1809d2416db8f2c0270c0a04a9
cf kv keys get "dns:<token>" --namespace-id c8b08f1809d2416db8f2c0270c0a04a9 --text
```

- KV namespace: `echo` (id: `c8b08f1809d2416db8f2c0270c0a04a9`)
- TTL: 300s per token entry
- Public liveness: `GET https://echo-collector.worker.hexly.ai/api/live` returns `{ "status": "ok", "version": "…", "service": "echo-collector" }` with `Cache-Control: no-store`. Version comes from `packages/collector/package.json`. This checks Worker liveness without reading or writing KV; existing `/health`, report and result routes retain their behavior.

### NS Records (Cloudflare)

| Type | Name | Value | Proxy |
|------|------|-------|-------|
| NS | `d` | `ns1.echo.nocoo.cloud` | Off |
| A | `ns1` | `74.226.88.37` | Off |

If jp2 IP changes, update both the `ns1` A record and Uptime Kuma monitoring.
