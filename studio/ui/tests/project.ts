import { modelOf } from "~/lib/model";
import type { Brick, Fact, Studio } from "~/lib/types";

export const fact = (name: string, text: string, more: Partial<Fact> = {}): Fact => ({
  name,
  view: "Rules",
  case: null,
  was: [],
  text,
  ...more,
});

export const brick = (id: string, facts: Fact[], more: Partial<Brick> = {}): Brick => ({
  mark: "1",
  id,
  kind: id.split("/")[0] as Brick["kind"],
  module: null,
  title: id,
  icon: null,
  area: null,
  params: [],
  uses: [],
  overwrites: [],
  facts,
  fields: [],
  shape: null,
  effect: null,
  provided: [],
  called: [],
  titles: {},
  summaries: {},
  sketch: null,
  weight: { total: 0, parts: [{ id, args: {}, words: 0 }], criteria: 0, tested: 0, checks: [], longest: null },
  used_by: [],
  reaches: [],
  proposals: [],
  decisions: [],
  ...more,
});

/** A project read in English, then in French. */
export const project = (bricks: Brick[], more: Partial<Studio> = {}) =>
  modelOf({
    views: [],
    bricks,
    middle: 0,
    areas: [],
    area_words: {},
    words: {},
    deciders: [],
    languages: [
      { code: "en", name: "English", main: true },
      { code: "fr", name: "Français" },
    ],
    legacy: [],
    decisions: [],
    proposals: [],
    findings: [],
    links: [],
    tickets: null,
    pages: [],
    looks: [],
    modules: [],
    offers: [],
    folders: [],
    circles: [],
    fresh: { bricks: {}, journeys: {}, decisions: {}, proposals: {} },
    ...more,
  });
