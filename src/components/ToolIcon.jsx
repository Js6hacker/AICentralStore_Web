import { useState } from "react";
import { Typography } from "@mui/material";
import { webUrl } from "../services/api";

function IconImage({ sources, name, loading, variant, size }) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const source = sources[sourceIndex];

  if (!source) {
    return (
      <Typography component="span" color="primary.light" variant={variant} fontWeight={800}>
        {Array.from(name?.trim() || "?")[0].toUpperCase()}
      </Typography>
    );
  }

  return (
    <img
      key={source}
      src={source}
      alt=""
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setSourceIndex(sourceIndex + 1)}
      style={{ width: size, height: size, objectFit: "contain" }}
    />
  );
}

export default function ToolIcon({ tool, loading = "lazy", variant = "h6", size = "60%" }) {
  const candidates = new Set();
  const iconUrl = webUrl(tool.iconurl);
  const websiteUrl = webUrl(tool.website);

  if (iconUrl) candidates.add(iconUrl.replace(/^http:/, "https:"));
  if (websiteUrl) {
    const { hostname, host } = new URL(websiteUrl);
    candidates.add(`https://www.google.com/s2/favicons?sz=128&domain=${encodeURIComponent(hostname)}`);
    candidates.add(`https://${host}/favicon.ico`);
  }
  const sources = [...candidates];

  return (
    <span aria-hidden="true" style={{ display: "contents" }}>
      <IconImage
        key={JSON.stringify(sources)}
        sources={sources}
        name={tool.name}
        loading={loading}
        variant={variant}
        size={size}
      />
    </span>
  );
}
