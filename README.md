# Power BI visual showcase

A quick-reference Power BI report with **one page per built-in visual** (38 visuals plus a contents page),
each backed by its **own SQL table(s) of random sample data** and its **own DAX measures**, so you can
pick a visual to discuss, then copy the table, SQL and DAX into your own report.

| What | Where |
|---|---|
| SQL Server / database | `NUC-PC\NUCPCSQL1` / `PowerBIShowcase` |
| SQL scripts (one per visual) | [sql/](sql/) - `NN_<Visual>.sql`, run in order by [deploy.ps1](deploy.ps1) |
| Power BI project (PBIP: TMDL model + PBIR report, text files) | [powerbi/PowerBIShowcase.pbip](powerbi/PowerBIShowcase.pbip) |
| Generator for the project | [powerbi/build-pbip.js](powerbi/build-pbip.js) - every page is one entry in its `PAGES` list |
| Per-page reference (tables, field wells, full DAX) | [docs/PAGES.md](docs/PAGES.md) |
| Paginated report (Report Builder) | [paginated/InvoiceList.rdl](paginated/InvoiceList.rdl) |

## Naming: how to find what feeds a page

Page **`NN Title`** uses SQL table(s) **`dbo.vNN_<Visual>_<Subject>`**, created by **`sql/NN_<Visual>.sql`**.
In the model, the Power BI table has the same name as the SQL table and holds that page's measures.
Power BI needs measure names to be unique across the whole model, so each measure ends with its page number,
e.g. `[Total Sales (01)]`; the visuals show the short name. Drop the suffix when you copy a measure into your own report.
No page uses another page's tables. On every page:

* the **header** says what the visual is good for (and any manual step), and
* the **"How this page is built"** panel on the right lists the script, tables, field wells and the full DAX.

The **00 Contents** page lists every visual (data in `dbo.v00_Contents_VisualCatalogue`).

## Rebuild / refresh

```powershell
.\deploy.ps1                  # (re)create all tables with fresh random data
node powerbi\build-pbip.js    # regenerate the Power BI project (reads columns from SQL Server)
```

Then open `powerbi\PowerBIShowcase.pbip` in Power BI Desktop and click **Refresh**.
`build-pbip.js` overwrites edits made in Desktop, so either make changes in the script or stop using it once you edit by hand.
To point at another server: `.\deploy.ps1 -Server "MYPC\SQLEXPRESS"`, set `SHOWCASE_SERVER` before running the generator,
or change the `SqlServer` parameter in Desktop (Transform data > Edit parameters).

## Visuals that need a manual step

| Page | Why | What to do |
|---|---|---|
| 20 Shape map | Preview visual | File > Options and settings > Options > Preview features > tick **Shape map visual**, restart Desktop. Default map is USA states; load your own TopoJSON for other countries. |
| 21 Azure Maps | Internet + tenant setting | Your admin must allow "Use Azure Maps visual"; accept the Azure Maps terms in Desktop if asked. |
| 28 Key influencers / 29 Decomposition tree | None normally | AI visuals; if they show a message, check File > Options > Global > Security "Use AI visuals" settings. |
| 30 Narrative | Copilot licence | The page uses a DAX-built sentence (works without a licence). The Copilot **Narrative** visual needs Copilot enabled and a Fabric/Premium capacity workspace. |
| 31 Paginated report | Built in Report Builder | Install Power BI Report Builder, open `paginated\InvoiceList.rdl`, preview, publish. To embed in the report, publish both and add the **Paginated report** visual. |
| 36 ArcGIS for Power BI | Sign-in + tenant setting | Add the ArcGIS visual in the empty space, sign in (or use standard maps), drag the fields listed on the page. |
| 37 Power Apps | Power Apps licence + sign-in | Add the Power Apps visual, add the fields, sign in, **Create new** app. Writing back to this on-premises SQL Server needs a data gateway. |
| 38 Power Automate | Power Automate licence + sign-in | Add the Power Automate visual, add the fields, **Edit > New > Instant cloud flow**. |

Pages 36-38 already contain the data (as a table) and the field list, so the visual drops straight in.

## Notes for programmers

* Data is random (`ABS(CHECKSUM(NEWID()))`) but shaped to tell a story on each page (trends, seasonality, a churn bias for Key influencers).
  Random values are drawn once in a `CROSS APPLY` and then mapped with `CHOOSE`; calling `CHOOSE(... NEWID() ...)` directly re-rolls per branch and can return NULL.
* Auto date/time is switched off; date axes use the date columns directly.
* Sort-by columns: Grade→GradeOrder (02), Priority→PriorityOrder (05), Step→StepOrder (14), Stage→StageOrder (15), Season→SeasonOrder (32).
* Interesting DAX: moving average (07), running total (08), % of parent with `REMOVEFILTERS` (05, 06, 10), combo across two fact tables (11),
  disconnected stage table for a cumulative funnel (15), `RANKX` (13), `ALLSELECTED` % of total (27), text narrative (30), SVG image measure (35).
