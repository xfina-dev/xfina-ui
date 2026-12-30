# xfina-ui

The theme and UI components of the xfina.dev sites, as one npm package: a Tailwind preset, light and dark mode shared across the sites, the shared header, and the shadcn-vue components every site uses. Each site imports what it needs and keeps no components of its own, so the three sites read as one product.

| | What it is | Where |
|---|---|---|
| **Xfina** (flagship) | The statement parser, published as a library and with its own UI, which is versioned | [xfina.dev](https://xfina.dev) |
| **Xfingine** | The core engine library. It has no site; its help pages are on crates.io, npm and PyPI | [GitHub](https://github.com/xfina-dev/xfingine) |
| **Xfina Data** | Open datasets (FX and inflation, with more as needed) | [data.xfina.dev](https://data.xfina.dev) |
| **Xfina Labs** | Apps built on Xfina and Xfingine, starting with the Portfolio Engine; not versioned | [labs.xfina.dev](https://labs.xfina.dev) |

Other products, such as xsteer.in and sakthipriyan.com, use these libraries and datasets with their own UI. They do not use xfina-ui.

## Setup on a site

Every site is Vue 3, Tailwind 3 and Vite.

```bash
npm install xfina-ui
```

```js
// vite.config.js: the plugin puts the theme script first in <head>, so
// light or dark is set before the first paint.
import vue from "@vitejs/plugin-vue";
import xfina from "xfina-ui/vite";
export default { plugins: [vue(), xfina()] };
```

```js
// tailwind.config.js: the preset brings every colour, the radius and dark
// mode. The last content path is required: Tailwind lets a site's `content`
// replace a preset's, and without it the components render unstyled.
import xfina from "xfina-ui/tailwind";
export default {
  presets: [xfina],
  content: ["./index.html", "./src/**/*.{vue,js}", "./node_modules/xfina-ui/dist/**/*.js"],
};
```

```js
// main.js
import "xfina-ui/style.css"; // the tokens, light and dark
import "./style.css";        // @tailwind base; @tailwind components; @tailwind utilities;
```

```vue
<!-- App.vue: once, around everything -->
<XfinaProvider>…</XfinaProvider>
```

`XfinaProvider` keeps the page still when a Select or Dialog opens: reka-ui would otherwise pad the page by the scrollbar's width on top of the space `style.css` already reserves for it, shifting everything left. It also provides the timing every `Tooltip` needs.

A site defines no colours: delete any `:root` / `.dark` token blocks and any copy of shadcn's `components/ui/`.

## What it provides

```vue
<script setup>
import { XfinaProvider, XfinaHeader, Button, Card, CardHeader, CardTitle, CardContent } from "xfina-ui";
</script>

<template>
  <XfinaProvider>
    <main class="xf-container space-y-8">
      <XfinaHeader site="data" heading />
      <Card>
        <CardHeader><CardTitle>USD/INR</CardTitle></CardHeader>
        <CardContent><Button size="sm">Download CSV</Button></CardContent>
      </Card>
    </main>
  </XfinaProvider>
</template>
```

### Components

shadcn-vue's, on reka-ui, owned here once: **Accordion, Button, Card, Dialog, Input, Label, Popover, Select, Table, Tooltip**, with the same parts and props as shadcn. Also:

| | |
|---|---|
| `Button variant="selected"` | The family's "chosen" state (an added item, a picked filter): a primary outline on a faint tint, never a filled primary, which glares in dark mode |
| `ColorPicker` | A theme colour picked from a swatch, such as each asset's colour in a table. `v-model` is a token name (`'chart-3'`); `colors` the token names on offer (default every chart slot, shown in rows around the colour wheel: reds to yellow, greens to sky, blues to violets, purples to pinks); `used` maps a token to who already uses it (`{ 'chart-1': 'Nifty 50' }`, leaving out the item's own), marked with a dot and named in its tooltip and accessible name ("Colour 3, used by Gold": a chart slot by its number, wherever the grid shows it; other tokens by their place in `colors`); `label` names what is coloured ("Colour for Gold"). Any number of colours; `columns` sets the grid's width, and by default it is as near a square as the set allows (⌈√n⌉ wide, so the 16 chart slots are 4×4 and 8 colours 3×3 with a gap). Arrow keys move, Enter or Space picks, Escape closes. A value outside `colors`, a token that is not defined, or a `columns` that is not a whole number from 1, throws |
| `Table container-class` | Classes for the table's scrolling wrapper, which `class` (on the `<table>`) cannot reach. For a table that scrolls inside a fixed-height box with its header in view: `<Table container-class="h-full">` (or `max-h-96`) and `<TableHeader class="sticky top-0 z-10 bg-card shadow-[inset_0_-1px_0_hsl(var(--border))]">`. The inset shadow is the header's rule: a row's border does not stick with it |
| `SeriesExplorer` | A time series browsed as a chart, a calendar or a table, with the period's change and CAGR. Imported from `xfina-ui/series-explorer`, not from the package root. See [Series explorer](#series-explorer) |
| `FeedbackCard` | How a tool went, after its results, then the way forward that fits the answer. See [Feedback card](#feedback-card) |
| `Field` | One labelled control: an Input, or a Select when `options` (strings or `{ value, label }`) or `groups` (`[{ label, options }]`) is given. `buttons` shows `options` side by side as a Segmented, for two or three short ones. `type`, `min`, `max`, `placeholder`, `disabled`; `unit` inside the box ("₹" before the number, others after); `hint` under it |
| `MoneyInput` | A rupee amount as a number and a unit in one box, `[15][Cr\|L\|k]`, with the amount in full in its `label`. `v-model` is in rupees, or `""` while empty. `aria` names it when there is no `label` |
| `CopyField` | A value joined to its copy button: `value`, optional `href` (makes the value a link), `label` (for "Copy URL"). One button width for "Copy" and "Copied"; a copy is confirmed with a check, as `selected` draws it |
| `Badge` | `variant`: `default`, `good`, `warning`, `critical`, or `soon` (planned, dashed). Status text stays readable at 4.5:1 |
| `Segmented` | One choice of a few: `v-model`, `options` (strings or `{ value, label }`), `label`, `disabled`. `size`: `default` is 36px overall, level with a Button `size="sm"`; `lg` is 44px, level with a Button `size="lg"`; `sm` is a compact 32px of its own. `variant`: `default` draws the chosen one as `selected` is, for a filter among controls; `primary` fills it as a default Button, for a switch that changes everything below it (`<Segmented v-model="unit" :options="['Nominal', 'Real']" size="lg" variant="primary" />`). An unknown size or variant throws |
| `cn()` | shadcn's class merger, for composing classes |

### Series explorer

```vue
<script setup>
// Its own entry point, and the one component that needs ECharts: a site that
// never imports this subpath never has to resolve ECharts, and needs none
// installed. Everything else comes from "xfina-ui" as before.
import { SeriesExplorer } from "xfina-ui/series-explorer";
</script>

<SeriesExplorer
  :rows="{ time: [/* epoch ms per row */], values: { close: [/* … */], adjClose: [/* … */] } }"
  :lines="[{ key: 'close', label: 'Close' }, { key: 'adjClose', label: 'Adj close' }]"
  :views="['chart', 'calendar', 'table']"
  :events="[{ time: '2026-06-15', label: 'Dividend 0.25' }]"
  frequency="daily"
  unit="INR per USD"
  label="USD/INR"
/>
```

**It takes data, never a path.** Xfina Data passes the rows it parsed from a published CSV, Xfina the price history it parsed from a statement, and Labs a series out of WASM or IndexedDB; nothing here fetches, so all three use the same component. A site that does fetch gives a `loader` instead of `rows`, and the explorer shows "Loading…" and then the failure, if any, in place of drawing something wrong.

One set of controls serves every view, and switching view keeps everything else as it was: **View** (when there is more than one), **Values** (Level, Change, and YoY where the series has it), **Period** (1Y, 5Y and 10Y, each offered only when the series is longer than it, and All), **From – to**, and the drag-to-choose slider under the view. The period's line (`2021-12-28 → 2026-12-28 · 5.0 years · 1,305 rows`) and a chip per line — from, to, change, and CAGR for a level — sit above it.

| | |
|---|---|
| `rows` | The data: `{ time, values, text }`. `time` is epoch milliseconds per row; `values` is an array of numbers per line, in `lines` order, or an object keyed by each line's `key`; `text` (optional, same shape) is each value as its source wrote it, so `90.50` stays `90.50` in tooltips, cells and the table. A line with no values, or a column of the wrong length, throws |
| `loader` | Or a function resolving to those rows, called on mount and again whenever it changes. Exactly one of `rows` and `loader`; neither or both throws |
| `lines` | Required: `[{ key, label }]`. The first line is what the calendar colours and what change and CAGR are about |
| `frequency` | `daily` (the default) or `monthly`; anything else throws. A monthly series counts a month from its first day, and draws its calendar as a month grid |
| `change` | `percent` (the default) or `points`. A series that is itself a percentage, such as a policy rate, changes by the difference (`+1.75 pp`) and has no CAGR: compounding a rate's difference means nothing |
| `views` | Any of `chart`, `calendar` and `table`; the default is chart and calendar, and the first is where the explorer opens. An unknown view throws |
| `year-on-year` | Offers YoY beside Level and Change |
| `events` | `[{ time, label }]`: dividends, splits, anything dated. Dashed rules on the chart, the words in the row's tooltip and in the table's Events column |
| `first`, `last` | The period's bounds when a site knows them before the rows are in, as `YYYY-MM-DD`, `YYYY-MM` or epoch ms, so a static page renders its controls. Taken from the rows otherwise |
| `sync-url` | Writes the view, the mode and the period into the query string (`?period=5y&view=calendar`), so a view can be shared. Off by default: a series held in the browser is not something a link can open |
| `label` | Names the chart, the calendar and the table for a screen reader ("USD/INR, chart") |
| `note` | Replaces the line under the view that says change and CAGR are computed in the browser. The rest of the note (what the calendar's colours and empty cells mean) follows the view |
| `page-size` | Rows per page in the table view; 50 by default |

**ECharts is an optional peer dependency** (`npm install echarts`), needed only by a site that imports `xfina-ui/series-explorer`. The explorer loads a trimmed build of it dynamically — line, bar and heatmap charts, the calendar, slider, grid, legend, tooltip and visual map, on the canvas renderer — so a page that mounts no explorer never fetches it, and one that does pays about 215 kB gzipped, in its own chunk.

The subpath is what makes the peer dependency optional. The dynamic import defers the fetch, not the resolution: the ECharts module's own imports are static, so a bundler resolves `echarts/charts` and the rest while it builds whatever entry point reaches them. On the main barrel that was every site, and a site with no ECharts installed failed to build over a component it does not mount. On its own entry point it is only the sites that ask for it.

`rowsFromCsv(text, lines)` is exported from the same subpath, for a site whose source is a CSV.

### Feedback card

```vue
<FeedbackCard
  product="Xfina Labs"
  tool="Portfolio Engine"
  repo="https://github.com/xfina-dev/xfina-labs"
  storage-key="xfina_labs_feedback_portfolio-engine"
  nudge="Found this useful? A minute of feedback shapes what we build next."
/>
```

The title is "Xfina Labs / Portfolio Engine · Feedback" ("Xfina Data · Feedback" without a `tool`), and the line under it carries the conversation. **Useful** offers a star on GitHub, a share (the share sheet where there is one, otherwise the page's link copied) and "Tell us what you used it for"; **Could be better** offers a problem report and a feature request. The chosen answer stays shown as selected: the other button switches it, the same one again clears it. A footer links all of them at any time, except after Could be better, whose buttons already do.

| | |
|---|---|
| `product` | Required: who the feedback goes to |
| `tool` | What was used, if the product has several. Fills each issue form's Tool field (the product, without it) |
| `repo` | Required: `https://github.com/<owner>/<name>`, where the issues open. Anything else throws |
| `storage-key` | Required: the localStorage key the answer is kept under, one per tool. The answer never leaves the browser; nothing is sent and nothing is counted |
| `templates` | The issue forms' file names without `.yml`, if a repository names them otherwise: `{ problem, idea, story }`, each defaulting to its key. An unknown key throws |
| `nudge` | A one-line lead-in, centred between two rules above the card |

The links open `<repo>/issues/new?template=<name>.yml&tool=<tool>`, and the problem link adds `environment` with the page and browser. **The site's repository needs the three issue forms** in `.github/ISSUE_TEMPLATE/`, with the field ids those parameters fill: copy [`issue-templates/`](issue-templates/) (`problem.yml`, `idea.yml`, `story.yml`, and `config.yml`, which keeps blank issues open) and change only their wording and placeholders. Without them GitHub opens a blank issue and the tool and page are lost.

### `XfinaHeader`

| | |
|---|---|
| `site` | Required: `xfina`, `labs` or `data`. Sets the title, tagline and GitHub link. Any other value throws, including `xfingine`, which has no site |
| `home` | Where the logo and title link to. Defaults to `/` |
| `heading` | Renders the title as `<h1>`, for a page with no other main heading |
| `own-privacy` + `@privacy` | For a site that runs analytics: the privacy button emits `privacy` and the site opens its own consent dialog. Otherwise a built-in dialog says nothing is collected |
| `#context` | The site's picker beside the title: version on Xfina, app on Labs, dataset on Data |
| `#tagline`, `#actions` | Replace the tagline; add buttons before privacy and theme |

The switcher lists the rest of the family (`Xfina · Xfingine · Data · Labs`, without the current site), followed by the site's GitHub repository, privacy and the theme toggle. Xfingine opens its GitHub repository in a new tab. Products built on the family are not in the header; they are in `XfinaFamily`'s "Used by" row.

### `XfinaFamily`

One card per member of the family, as xsteer.in shows its projects; pass `site` to mark the current one. Below them, set apart and smaller, **Used by**: the products built on the family (Building Wealth, on Xfina Data and moving to Xfina and Xfingine; Xsteer, The Personal Finance OS, on Xfina, Xfingine and Xfina Data), from `USED_BY`. They have their own brands, so they are not drawn as members.

### Theme and charts

| | |
|---|---|
| `useXfinaTheme()` | `{ isDark, toggle }`. The choice is a cookie on xfina.dev, so it holds on every subdomain |
| `chart.series()` | The sixteen series colours as `rgb()`, in the order they are assigned |
| `chart.ramp("seq" \| "div")` | Five steps for magnitude, or for change (fall, none, rise) |
| `chart.echarts()` | `{ color, textStyle, legend, tooltip, axis }` to spread into an ECharts option |

Read chart colours at draw time and again on the `themechange` window event.

### Tokens

Colours are HSL triplets, used through the preset (`bg-primary`, `text-muted-foreground`, `bg-chart-1`, `text-status-warning-text`, with opacity such as `bg-primary/10`) or directly as `hsl(var(--name))`.

- **Interface:** shadcn zinc, except `primary`, which is the brand blue from the logo (white text in both modes). Blue used as text takes `primary-text`, which stays readable on the dark surface.
- **Charts:** `chart-1` … `chart-16`. Assign them in order: the order keeps neighbouring series apart for colour-blind readers. Past eight series, some that are not neighbours look alike (no sixteen colours all stay apart), so a chart with more than eight names every series with a legend and direct labels or a table, never by colour alone. `ColorPicker` shows them grouped by hue instead, so a reader finds the colour they want; a site still gives its items their defaults in slot order, and the picker is for a reader choosing another.
- **Ramps:** `seq-1..5` for magnitude, `div-1..5` for change.
- **Status:** `status-good`, `-warning`, `-serious`, `-critical`, each with a `-text` step for text. They mark a state, never a series.

`.xf-container` is the page column: 72rem of content with 32px padding outside it, and a 16px gutter on a phone.

## Development

```bash
npm install
npm run demo     # the gallery, from source, at http://localhost:4310
npm test         # components, preset, theme and tokens
npm run build    # dist/: the components, style.css, the preset and the Vite plugin
```

Releases are tagged `vX.Y.Z` on `main`; the Publish workflow puts that version on npm with provenance.
