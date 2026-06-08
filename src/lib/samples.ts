// Sample data is imported (and therefore bundled) directly from the committed
// /public/samples JSON. This means the default experience renders instantly on
// first paint with zero network requests. Each file is a callsignal analysis of
// a real, recent earnings call (see README for sources); quotes are verbatim
// from the public transcripts.
import nvda from "../../public/samples/nvda.json";
import tsla from "../../public/samples/tsla.json";
import nflx from "../../public/samples/nflx.json";
import type { Analysis, SampleId } from "./schema";

export const SAMPLES: Record<SampleId, Analysis> = {
  nvda: nvda as Analysis,
  tsla: tsla as Analysis,
  nflx: nflx as Analysis,
};

// Order shows the range of the signal: strongest constructive → mixed.
export const SAMPLE_ORDER: SampleId[] = ["nvda", "nflx", "tsla"];
