import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getApp } from "@/lib/api";
import { clip } from "@/lib/format";

export const alt = "App on Zend Discover";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 300;

const font = (file: string) => readFile(path.join(process.cwd(), "app/fonts", file));

/** The app's icon as a data URL, or null. The image renderer reads PNG and JPEG, so anything else is skipped. */
async function iconData(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const type = r.headers.get("content-type") ?? "";
    if (!r.ok || !/^image\/(png|jpeg)$/.test(type)) return null;
    const bytes = Buffer.from(await r.arrayBuffer());
    if (bytes.length > 1_500_000) return null;
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

/** The picture that shows when an app's link is shared: icon, name and tagline on Zend's paper colour. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let name = "Zend Discover";
  let tagline: string | null = null;
  let icon: string | null = null;
  let people: string | null = null;
  try {
    const app = await getApp(slug);
    if (app) {
      name = app.name;
      tagline = app.tagline;
      icon = await iconData(app.icon_url);
      const f = app.facts.find((x) => /people use this/i.test(x.label));
      people = f ? (f.value === "1" ? "1 person uses this" : `${f.value} people use this`) : null;
    }
  } catch {
    // An app that can't be read still gets a plain Zend Discover card, never an error picture.
  }
  const [bold, regular] = await Promise.all([font("Geist-Bold.ttf"), font("Geist-Regular.ttf")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F2F1ED",
          color: "#0F0F0E",
          padding: 72,
          fontFamily: "Geist",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 700 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#FF4D1A" }} />
          <span>Zend</span>
          <span style={{ color: "#5C5B57", fontWeight: 400 }}>Discover</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 56 }}>
          {icon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={icon} width={240} height={240} style={{ borderRadius: 56, objectFit: "cover" }} alt="" />
          ) : (
            <div
              style={{
                width: 240,
                height: 240,
                borderRadius: 56,
                background: "#E8E6E1",
                color: "#5C5B57",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 120,
                fontWeight: 700,
              }}
            >
              {name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: name.length > 18 ? 64 : 84, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>{name}</div>
            {tagline && (
              <div style={{ marginTop: 20, fontSize: 34, color: "#5C5B57", lineHeight: 1.3 }}>{clip(tagline, 110)}</div>
            )}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#5C5B57" }}>
          <span>{people ?? "Open it with your people on Zend"}</span>
          <span style={{ color: "#0F0F0E", fontWeight: 700 }}>discover.usezend.app</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: bold, weight: 700, style: "normal" },
        { name: "Geist", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
