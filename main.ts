// ETH Tomorrow forecast entry — writes the forecast to /output/entry.txt.
// Standard library only; deterministic: identical output on every run.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

type Forecast = {
  anchorPrice: number; // live ETH price the call is anchored to (USD)
  targetPrice: number; // price call for tomorrow (USD)
  invalidationPrice: number; // level at which the thesis is wrong (USD)
  call: string;
  thesis: string;
  invalidation: string;
};

const forecast: Forecast = {
  anchorPrice: 1290,
  targetPrice: 1400,
  invalidationPrice: 1250,
  call: "Call: ETH rises to $1,400 tomorrow from ~$1,290.",
  thesis:
    "Thesis: BTC's slide from ~$48,000 to ~$42,500 was a leveraged-long liquidation cascade, not spot selling — funding has flipped negative while ETH held $1,250 through the washout. With longs flushed and shorts crowded, the next move is a short-covering relief rally; ETH's ~1.3x beta to BTC carries it to $1,400 as BTC stabilises above $42,000.",
  invalidation:
    "Invalidation: an ETH daily close below $1,250 breaks the level that held the cascade, proving spot selling — not leverage — is driving the move.",
};

function validate(f: Forecast): void {
  for (const [name, value] of Object.entries({
    anchorPrice: f.anchorPrice,
    targetPrice: f.targetPrice,
    invalidationPrice: f.invalidationPrice,
  })) {
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
      throw new Error(`invalid price for ${name}: ${String(value)}`);
    }
  }
  for (const [name, part] of Object.entries({
    call: f.call,
    thesis: f.thesis,
    invalidation: f.invalidation,
  })) {
    if (!part || !part.trim()) {
      throw new Error(`missing forecast part: ${name}`);
    }
  }
  if (!f.call.includes(`$${f.targetPrice.toLocaleString("en-US")}`)) {
    throw new Error("call does not state the target price");
  }
  if (!f.invalidation.includes(`$${f.invalidationPrice.toLocaleString("en-US")}`)) {
    throw new Error("invalidation does not state the invalidation level");
  }
  if (!(f.invalidationPrice < f.anchorPrice && f.anchorPrice < f.targetPrice)) {
    throw new Error("prices must order: invalidation < anchor < target");
  }
}

function render(f: Forecast): string {
  return [f.call, f.thesis, f.invalidation].join("\n") + "\n";
}

function main(): void {
  validate(forecast);
  const text = render(forecast);
  const chars = [...text].length;
  if (chars < 1 || chars > 600) {
    throw new Error(`forecast must be 1-600 characters, got ${chars}`);
  }
  const outPath = process.env.ENTRY_OUTPUT ?? "/output/entry.txt";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, text, "utf8");
}

main();
