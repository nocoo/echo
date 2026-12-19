import { describe, expect, test } from "bun:test";

import { globalCache } from "../../../src/services/ipdb.js";
import { Ip2RegionProvider, parseRegion } from "../../../src/services/providers/ip2region.js";

describe("Ip2RegionProvider", () => {
  test("lookup resolves IPv4 using v4 client", async () => {
    globalCache.__ipdbCache = {
      v4: {
        client: { search: async () => "中国|江苏省|南京市|电信|CN" },
        loadedAt: Date.now(),
      },
    };

    const provider = new Ip2RegionProvider();
    const result = await provider.lookup("1.2.3.4");

    expect(result).toEqual({
      country: "中国",
      countryCode: "CN",
      province: "江苏省",
      city: "南京市",
      latitude: null,
      longitude: null,
      isp: "电信",
      asn: null,
      asOrg: "",
    });
  });

  test("lookup resolves IPv6 using v6 client", async () => {
    globalCache.__ipdbCache = {
      v6: {
        client: { search: async () => "美国|加利福尼亚|洛杉矶|Google|US" },
        loadedAt: Date.now(),
      },
    };

    const provider = new Ip2RegionProvider();
    const result = await provider.lookup("2001:db8::1");

    expect(result).toEqual({
      country: "美国",
      countryCode: "US",
      province: "加利福尼亚",
      city: "洛杉矶",
      latitude: null,
      longitude: null,
      isp: "Google",
      asn: null,
      asOrg: "",
    });
  });

  test("name and attribution are correct", () => {
    const provider = new Ip2RegionProvider();
    expect(provider.name).toBe("ip2region");
    expect(provider.attribution).toContain("ip2region.net");
  });
});

describe("parseRegion", () => {
  test("parses full region string", () => {
    expect(parseRegion("中国|江苏省|南京市|电信|CN")).toEqual({
      country: "中国",
      countryCode: "CN",
      province: "江苏省",
      city: "南京市",
      latitude: null,
      longitude: null,
      isp: "电信",
      asn: null,
      asOrg: "",
    });
  });

  test("handles missing fields", () => {
    expect(parseRegion("US|CA")).toEqual({
      country: "US",
      countryCode: "",
      province: "CA",
      city: "",
      latitude: null,
      longitude: null,
      isp: "",
      asn: null,
      asOrg: "",
    });
  });

  test("handles empty string", () => {
    expect(parseRegion("")).toEqual({
      country: "",
      countryCode: "",
      province: "",
      city: "",
      latitude: null,
      longitude: null,
      isp: "",
      asn: null,
      asOrg: "",
    });
  });

  test("handles all fields empty", () => {
    expect(parseRegion("||||")).toEqual({
      country: "",
      countryCode: "",
      province: "",
      city: "",
      latitude: null,
      longitude: null,
      isp: "",
      asn: null,
      asOrg: "",
    });
  });

  test("normalizes the 0 placeholder to an empty field", () => {
    expect(parseRegion("United States|California|0|Google LLC|US")).toMatchObject({
      country: "United States",
      city: "",
      isp: "Google LLC",
      countryCode: "US",
    });

    expect(parseRegion("Australia|Queensland|Brisbane|0|AU")).toMatchObject({
      city: "Brisbane",
      isp: "",
    });
  });

  test("normalizes a region made only of placeholders", () => {
    expect(parseRegion("0|0|0|0|0")).toMatchObject({
      country: "",
      countryCode: "",
      province: "",
      city: "",
      isp: "",
    });
  });
});
