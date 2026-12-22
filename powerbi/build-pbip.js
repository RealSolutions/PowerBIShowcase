// Generates the Power BI project (PBIP = TMDL semantic model + PBIR report) for the visual showcase,
// plus sql/39_VisualCatalogue.sql (the Contents page data).
//
//   1. .\deploy.ps1                    (creates/refreshes the SQL tables)
//   2. node powerbi\build-pbip.js      (reads the table columns from SQL Server, writes the project)
//   3. open powerbi\PowerBIShowcase.pbip in Power BI Desktop and click Refresh
//
// Everything about a page lives in ONE entry of the PAGES array below: the SQL script and tables,
// the DAX measures, and the visual(s). Re-running this script overwrites edits made in Desktop.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const root = __dirname;
const NAME = 'PowerBIShowcase';
const SERVER = process.env.SHOWCASE_SERVER || 'NUC-PC\\NUCPCSQL1';
const DATABASE = 'PowerBIShowcase';
const S = 'https://developer.microsoft.com/json-schemas/fabric';

const guid = (seed) => {
  const h = crypto.createHash('md5').update(seed).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
};
const write = (rel, content) => {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content, null, 2) + '\n', 'utf8');
};
const tabs = (text) => text.split('\n').map(l => { const m = l.match(/^( {4})+/); return m ? '\t'.repeat(m[0].length / 4) + l.slice(m[0].length) : l; }).join('\n');
const pad = (n) => String(n).padStart(2, '0');
const q = (n) => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(n) ? n : `'${n.replace(/'/g, "''")}'`);

/* ============================================================== field helpers used by the pages */
const col = (t, c) => ({ Column: { Expression: { SourceRef: { Entity: t } }, Property: c } });
// Measure names must be unique across the WHOLE model, so each page's measures get the page number as a
// suffix, e.g. [Total Sales (01)]. Visuals show the short name via the projection's displayName.
const RENAME = {};                       // 'table|short name' -> model name
const msr = (t, m) => ({ Measure: { Expression: { SourceRef: { Entity: t } }, Property: RENAME[`${t}|${m}`] ?? m }, _short: m });
const lit = (v) => ({ expr: { Literal: { Value: v } } });
const str = (s) => lit(`'${String(s).replace(/'/g, "''")}'`);
const colour = (c) => ({ solid: { color: str(c) } });

/* ============================================================== PAGES
   no/key      page number and short name (page = "NN <title>")
   sql         script in ..\sql that creates the tables
   tables      SQL tables/views imported into the model (Power BI table name = SQL name)
   measures    [table, name, DAX, format, extra]  (extra: { dataCategory })
   wells       how the visual's field wells are filled (shown on the page for programmers)
   visuals     (box) => [[id, [x,y,w,h], visualBody], ...]   box = main area {x,y,w,h}
   useFor      one-line advice shown in the page header and on the Contents page
   manual      anything Power BI cannot do from files alone (licence, sign-in, preview switch)    */
const PAGES = [];
const page = (p) => PAGES.push(p);
const T = (no, rest) => `v${String(no).padStart(2, '0')}_${rest}`;

// ---- 01-06 bar and column family
page({ no: 1, title: 'Stacked bar', visual: 'Stacked bar chart', sql: '01_StackedBarChart.sql', tables: [T(1, 'StackedBar_SalesByRegion')],
  useFor: 'Compare totals across categories (long labels fit) and show what each total is made of.',
  measures: [[T(1, 'StackedBar_SalesByRegion'), 'Total Sales', `SUM ( ${T(1, 'StackedBar_SalesByRegion')}[SalesAmount] )`, '"£"#,0']],
  wells: ['Y-axis: Region', 'Legend: ProductCategory', 'X-axis: [Total Sales]'],
  visuals: (b) => [['main', b, chart('barChart', { Category: [col(T(1, 'StackedBar_SalesByRegion'), 'Region')], Series: [col(T(1, 'StackedBar_SalesByRegion'), 'ProductCategory')], Y: [msr(T(1, 'StackedBar_SalesByRegion'), 'Total Sales')] }, 'Sales by region and product category')]],
});
page({ no: 2, title: 'Stacked column', visual: 'Stacked column chart', sql: '02_StackedColumnChart.sql', tables: [T(2, 'StackedColumn_Headcount')],
  useFor: 'Totals for a few categories or time periods, with the breakdown stacked inside each column.',
  measures: [[T(2, 'StackedColumn_Headcount'), 'Headcount', `COUNTROWS ( ${T(2, 'StackedColumn_Headcount')} )`, '#,0']],
  wells: ['X-axis: Department', 'Legend: Grade (sorted by GradeOrder)', 'Y-axis: [Headcount]'],
  visuals: (b) => [['main', b, chart('columnChart', { Category: [col(T(2, 'StackedColumn_Headcount'), 'Department')], Series: [col(T(2, 'StackedColumn_Headcount'), 'Grade')], Y: [msr(T(2, 'StackedColumn_Headcount'), 'Headcount')] }, 'Headcount by department and grade', { sortBy: msr(T(2, 'StackedColumn_Headcount'), 'Headcount'), dir: 'Descending' })]],
});
page({ no: 3, title: 'Clustered bar', visual: 'Clustered bar chart', sql: '03_ClusteredBarChart.sql', tables: [T(3, 'ClusteredBar_SurveyScores')],
  useFor: 'Compare two or three series side by side within each category; good for long category names.',
  measures: [[T(3, 'ClusteredBar_SurveyScores'), 'Average Score', `AVERAGE ( ${T(3, 'ClusteredBar_SurveyScores')}[Score] )`, '0.0'],
             [T(3, 'ClusteredBar_SurveyScores'), 'Responses', `COUNTROWS ( ${T(3, 'ClusteredBar_SurveyScores')} )`, '#,0']],
  wells: ['Y-axis: Team', 'Legend: SurveyYear', 'X-axis: [Average Score]'],
  visuals: (b) => [['main', b, chart('clusteredBarChart', { Category: [col(T(3, 'ClusteredBar_SurveyScores'), 'Team')], Series: [col(T(3, 'ClusteredBar_SurveyScores'), 'SurveyYear')], Y: [msr(T(3, 'ClusteredBar_SurveyScores'), 'Average Score')] }, 'Average engagement score by team, 2025 v 2026', { labels: true })]],
});
page({ no: 4, title: 'Clustered column', visual: 'Clustered column chart', sql: '04_ClusteredColumnChart.sql', tables: [T(4, 'ClusteredColumn_QuarterlyRevenue')],
  useFor: 'Compare a handful of series at each point in time (keep it to about four series).',
  measures: [[T(4, 'ClusteredColumn_QuarterlyRevenue'), 'Total Revenue', `SUM ( ${T(4, 'ClusteredColumn_QuarterlyRevenue')}[Revenue] )`, '"£"#,0']],
  wells: ['X-axis: Quarter', 'Legend: Channel', 'Y-axis: [Total Revenue]'],
  visuals: (b) => [['main', b, chart('clusteredColumnChart', { Category: [col(T(4, 'ClusteredColumn_QuarterlyRevenue'), 'Quarter')], Series: [col(T(4, 'ClusteredColumn_QuarterlyRevenue'), 'Channel')], Y: [msr(T(4, 'ClusteredColumn_QuarterlyRevenue'), 'Total Revenue')] }, 'Revenue by quarter and channel', { sortBy: col(T(4, 'ClusteredColumn_QuarterlyRevenue'), 'Quarter') })]],
});
page({ no: 5, title: '100% stacked bar', visual: '100% stacked bar chart', sql: '05_100PctStackedBarChart.sql', tables: [T(5, 'PctStackedBar_SupportTickets')],
  useFor: 'Compare the mix (proportions) across categories when the totals differ or do not matter.',
  measures: [[T(5, 'PctStackedBar_SupportTickets'), 'Tickets', `COUNTROWS ( ${T(5, 'PctStackedBar_SupportTickets')} )`, '#,0'],
             [T(5, 'PctStackedBar_SupportTickets'), 'Share of Product Tickets', `DIVIDE ( [Tickets], CALCULATE ( [Tickets], REMOVEFILTERS ( ${T(5, 'PctStackedBar_SupportTickets')}[Priority], ${T(5, 'PctStackedBar_SupportTickets')}[PriorityOrder] ) ) )`, '0.0%']],
  wells: ['Y-axis: Product', 'Legend: Priority (sorted by PriorityOrder)', 'X-axis: [Tickets]', 'Tooltips: [Share of Product Tickets]'],
  visuals: (b) => [['main', b, chart('hundredPercentStackedBarChart', { Category: [col(T(5, 'PctStackedBar_SupportTickets'), 'Product')], Series: [col(T(5, 'PctStackedBar_SupportTickets'), 'Priority')], Y: [msr(T(5, 'PctStackedBar_SupportTickets'), 'Tickets')], Tooltips: [msr(T(5, 'PctStackedBar_SupportTickets'), 'Share of Product Tickets')] }, 'Ticket priority mix by product', { labels: true })]],
});
page({ no: 6, title: '100% stacked column', visual: '100% stacked column chart', sql: '06_100PctStackedColumnChart.sql', tables: [T(6, 'PctStackedColumn_MarketShare')],
  useFor: 'Show how shares of a whole change over time or across categories.',
  measures: [[T(6, 'PctStackedColumn_MarketShare'), 'Units Sold', `SUM ( ${T(6, 'PctStackedColumn_MarketShare')}[UnitsSold] )`, '#,0'],
             [T(6, 'PctStackedColumn_MarketShare'), 'Market Share', `DIVIDE ( [Units Sold], CALCULATE ( [Units Sold], REMOVEFILTERS ( ${T(6, 'PctStackedColumn_MarketShare')}[Brand] ) ) )`, '0.0%']],
  wells: ['X-axis: SalesYear', 'Legend: Brand', 'Y-axis: [Units Sold]', 'Tooltips: [Market Share]'],
  visuals: (b) => [['main', b, chart('hundredPercentStackedColumnChart', { Category: [col(T(6, 'PctStackedColumn_MarketShare'), 'SalesYear')], Series: [col(T(6, 'PctStackedColumn_MarketShare'), 'Brand')], Y: [msr(T(6, 'PctStackedColumn_MarketShare'), 'Units Sold')], Tooltips: [msr(T(6, 'PctStackedColumn_MarketShare'), 'Market Share')] }, 'Market share by brand and year', { sortBy: col(T(6, 'PctStackedColumn_MarketShare'), 'SalesYear'), labels: true })]],
});

// ---- 07-13 line, area, combo, ribbon
const V7 = T(7, 'Line_WebsiteVisits');
page({ no: 7, title: 'Line', visual: 'Line chart', sql: '07_LineChart.sql', tables: [V7],
  useFor: 'Continuous change over time; many points; trends and seasonality.',
  measures: [[V7, 'Total Visits', `SUM ( ${V7}[Visits] )`, '#,0'],
             [V7, 'Visits 7 Day Avg', `VAR LastDay = MAX ( ${V7}[VisitDate] )
RETURN
    AVERAGEX (
        FILTER ( ALL ( ${V7}[VisitDate] ), ${V7}[VisitDate] > LastDay - 7 && ${V7}[VisitDate] <= LastDay ),
        CALCULATE ( [Total Visits] )
    )`, '#,0']],
  wells: ['X-axis: VisitDate', 'Y-axis: [Total Visits], [Visits 7 Day Avg]'],
  visuals: (b) => [['main', b, chart('lineChart', { Category: [col(V7, 'VisitDate')], Y: [msr(V7, 'Total Visits'), msr(V7, 'Visits 7 Day Avg')] }, 'Daily website visits in 2026 with a 7-day moving average', { sortBy: col(V7, 'VisitDate') })]],
});
const V8 = T(8, 'Area_SolarOutput');
page({ no: 8, title: 'Area', visual: 'Area chart', sql: '08_AreaChart.sql', tables: [V8],
  useFor: 'A line chart with the area filled, to emphasise volume or a running total over time.',
  measures: [[V8, 'Output MWh', `SUM ( ${V8}[OutputMWh] )`, '#,0'],
             [V8, 'Cumulative Output MWh', `VAR ThisMonth = MAX ( ${V8}[OutputMonth] )
RETURN
    CALCULATE ( [Output MWh], FILTER ( ALL ( ${V8}[OutputMonth] ), ${V8}[OutputMonth] <= ThisMonth ) )`, '#,0']],
  wells: ['Top chart  X-axis: OutputMonth, Y-axis: [Output MWh]', 'Bottom chart  X-axis: OutputMonth, Y-axis: [Cumulative Output MWh]'],
  visuals: (b) => {
    const h = Math.floor((b.h - 12) / 2);
    return [['monthly', { ...b, h }, chart('areaChart', { Category: [col(V8, 'OutputMonth')], Y: [msr(V8, 'Output MWh')] }, 'Solar farm output per month (MWh)', { sortBy: col(V8, 'OutputMonth') })],
            ['cumulative', { ...b, y: b.y + h + 12, h }, chart('areaChart', { Category: [col(V8, 'OutputMonth')], Y: [msr(V8, 'Cumulative Output MWh')] }, 'Cumulative output (DAX running total)', { sortBy: col(V8, 'OutputMonth') })]];
  },
});
const V9 = T(9, 'StackedArea_EnergyMix');
page({ no: 9, title: 'Stacked area', visual: 'Stacked area chart', sql: '09_StackedAreaChart.sql', tables: [V9],
  useFor: 'A total over time and how much each part contributes to it.',
  measures: [[V9, 'Generation GWh', `SUM ( ${V9}[GenerationGWh] )`, '#,0']],
  wells: ['X-axis: GenerationMonth', 'Legend: Source', 'Y-axis: [Generation GWh]'],
  visuals: (b) => [['main', b, chart('stackedAreaChart', { Category: [col(V9, 'GenerationMonth')], Series: [col(V9, 'Source')], Y: [msr(V9, 'Generation GWh')] }, 'Electricity generated by source (GWh)', { sortBy: col(V9, 'GenerationMonth') })]],
});
const V10 = T(10, 'PctStackedArea_DeviceTraffic');
page({ no: 10, title: '100% stacked area', visual: '100% stacked area chart', sql: '10_100PctStackedAreaChart.sql', tables: [V10],
  useFor: 'A changing mix over time when the total is not the point.',
  measures: [[V10, 'Total Sessions', `SUM ( ${V10}[Sessions] )`, '#,0'],
             [V10, 'Share of Sessions', `DIVIDE ( [Total Sessions], CALCULATE ( [Total Sessions], REMOVEFILTERS ( ${V10}[DeviceType] ) ) )`, '0.0%']],
  wells: ['X-axis: SessionMonth', 'Legend: DeviceType', 'Y-axis: [Total Sessions]', 'Tooltips: [Share of Sessions]'],
  visuals: (b) => [['main', b, chart('hundredPercentStackedAreaChart', { Category: [col(V10, 'SessionMonth')], Series: [col(V10, 'DeviceType')], Y: [msr(V10, 'Total Sessions')], Tooltips: [msr(V10, 'Share of Sessions')] }, 'Share of website sessions by device', { sortBy: col(V10, 'SessionMonth') })]],
});
const V11 = T(11, 'LineStackedColumn_Sales'), V11T = T(11, 'LineStackedColumn_Target'), V11M = T(11, 'LineStackedColumn_Month');
page({ no: 11, title: 'Line and stacked column', visual: 'Line and stacked column chart', sql: '11_LineAndStackedColumnChart.sql', tables: [V11M, V11, V11T],
  relationships: [[V11, 'SalesMonth', V11M, 'SalesMonth'], [V11T, 'SalesMonth', V11M, 'SalesMonth']],
  useFor: 'Actuals broken down as stacked columns, compared with a single line such as a target.',
  measures: [[V11, 'Actual Sales', `SUM ( ${V11}[Sales] )`, '"£"#,0'],
             [V11, 'Sales Target', `SUM ( ${V11T}[SalesTarget] )`, '"£"#,0'],
             [V11, 'Variance to Target', '[Actual Sales] - [Sales Target]', '"£"#,0;-"£"#,0']],
  wells: [`X-axis: ${V11M}[SalesMonth]`, 'Column legend: Channel', 'Column y-axis: [Actual Sales]', 'Line y-axis: [Sales Target]', 'Tooltips: [Variance to Target]',
          'Model: Sales and Target both relate to the Month table'],
  visuals: (b) => [['main', b, chart('lineStackedColumnComboChart', { Category: [col(V11M, 'SalesMonth')], Series: [col(V11, 'Channel')], Y: [msr(V11, 'Actual Sales')], Y2: [msr(V11, 'Sales Target')], Tooltips: [msr(V11, 'Variance to Target')] }, 'Monthly sales by channel against target', { sortBy: col(V11M, 'SalesMonth'), categorical: true })]],
});
const V12 = T(12, 'LineClusteredColumn_RevenueCost');
page({ no: 12, title: 'Line and clustered column', visual: 'Line and clustered column chart', sql: '12_LineAndClusteredColumnChart.sql', tables: [V12],
  useFor: 'Two or more amounts side by side plus a ratio or rate on a second axis.',
  measures: [[V12, 'Total Revenue', `SUM ( ${V12}[Revenue] )`, '"£"#,0'],
             [V12, 'Total Cost', `SUM ( ${V12}[Cost] )`, '"£"#,0'],
             [V12, 'Gross Margin %', 'DIVIDE ( [Total Revenue] - [Total Cost], [Total Revenue] )', '0.0%']],
  wells: ['X-axis: FinancialMonth', 'Column y-axis: [Total Revenue], [Total Cost]', 'Line y-axis: [Gross Margin %] (secondary axis)'],
  visuals: (b) => [['main', b, chart('lineClusteredColumnComboChart', { Category: [col(V12, 'FinancialMonth')], Y: [msr(V12, 'Total Revenue'), msr(V12, 'Total Cost')], Y2: [msr(V12, 'Gross Margin %')] }, 'Revenue and cost with gross margin %', { sortBy: col(V12, 'FinancialMonth'), categorical: true })]],
});
const V13 = T(13, 'Ribbon_ProductLineSales');
page({ no: 13, title: 'Ribbon', visual: 'Ribbon chart', sql: '13_RibbonChart.sql', tables: [V13],
  useFor: 'Rank changes over time: which item is on top in each period and when one overtakes another.',
  measures: [[V13, 'Total Sales', `SUM ( ${V13}[Sales] )`, '"£"#,0'],
             [V13, 'Sales Rank', `IF ( HASONEVALUE ( ${V13}[ProductLine] ), RANKX ( ALLSELECTED ( ${V13}[ProductLine] ), [Total Sales] ) )`, '0']],
  wells: ['X-axis: Quarter', 'Legend: ProductLine', 'Y-axis: [Total Sales]', 'Tooltips: [Sales Rank]'],
  visuals: (b) => [['main', b, chart('ribbonChart', { Category: [col(V13, 'Quarter')], Series: [col(V13, 'ProductLine')], Y: [msr(V13, 'Total Sales')], Tooltips: [msr(V13, 'Sales Rank')] }, 'Quarterly sales by product line (ribbons show rank changes)', { sortBy: col(V13, 'Quarter') })]],
});

// ---- 14-19 waterfall, funnel, scatter, pie, doughnut, treemap
const V14 = T(14, 'Waterfall_ProfitBridge');
page({ no: 14, title: 'Waterfall', visual: 'Waterfall chart', sql: '14_WaterfallChart.sql', tables: [V14],
  useFor: 'How a starting value is built up or eroded by positive and negative steps to reach a total.',
  measures: [[V14, 'Total Amount', `SUM ( ${V14}[Amount] )`, '"£"#,0;-"£"#,0'],
             [V14, 'Net Profit', `CALCULATE ( [Total Amount], REMOVEFILTERS ( ${V14} ) )`, '"£"#,0;-"£"#,0']],
  wells: ['Category: Step (sorted by StepOrder)', 'Y-axis: [Total Amount]  (+ rises, - falls; Total added automatically)'],
  visuals: (b) => [['main', b, chart('waterfallChart', { Category: [col(V14, 'Step')], Y: [msr(V14, 'Total Amount')] }, 'Profit bridge: from revenue to net profit', { sortBy: col(V14, 'Step'), labels: true })]],
});
const V15 = T(15, 'Funnel_SalesPipeline'), V15S = T(15, 'Funnel_Stage');
page({ no: 15, title: 'Funnel', visual: 'Funnel', sql: '15_Funnel.sql', tables: [V15S, V15],
  useFor: 'A sequential process where numbers fall away at each stage (sales pipeline, sign-up steps).',
  measures: [[V15, 'Opportunities Reaching Stage', `VAR ThisStage = MAX ( ${V15S}[StageOrder] )
RETURN
    CALCULATE ( COUNTROWS ( ${V15} ), ${V15}[FurthestStageOrder] >= ThisStage )`, '#,0'],
             [V15, 'Conversion from Lead', `DIVIDE ( [Opportunities Reaching Stage], CALCULATE ( [Opportunities Reaching Stage], REMOVEFILTERS ( ${V15S} ), ${V15S}[StageOrder] = 1 ) )`, '0.0%']],
  wells: [`Category: ${V15S}[Stage] (sorted by StageOrder)`, 'Values: [Opportunities Reaching Stage]', 'Tooltips: [Conversion from Lead]',
          'Model: the Stage table is deliberately NOT related; the measure counts deals whose furthest stage >= this stage'],
  visuals: (b) => [['main', b, chart('funnel', { Category: [col(V15S, 'Stage')], Y: [msr(V15, 'Opportunities Reaching Stage')], Tooltips: [msr(V15, 'Conversion from Lead')] }, 'Sales pipeline: opportunities reaching each stage', { sortBy: col(V15S, 'Stage'), labels: true, noAxes: true })]],
});
const V16 = T(16, 'Scatter_StorePerformance');
page({ no: 16, title: 'Scatter', visual: 'Scatter chart', sql: '16_ScatterChart.sql', tables: [V16],
  useFor: 'The relationship (correlation) between two measures, clusters and outliers; bubble size adds a third.',
  measures: [[V16, 'Floor Space sqm', `SUM ( ${V16}[FloorSpaceSqm] )`, '#,0'],
             [V16, 'Annual Sales', `SUM ( ${V16}[AnnualSales] )`, '"£"#,0'],
             [V16, 'Total Staff', `SUM ( ${V16}[Staff] )`, '#,0'],
             [V16, 'Sales per sqm', 'DIVIDE ( [Annual Sales], [Floor Space sqm] )', '"£"#,0']],
  wells: ['Values (details): StoreName', 'X-axis: [Floor Space sqm]', 'Y-axis: [Annual Sales]', 'Size: [Total Staff]', 'Legend: Region', 'Tooltips: [Sales per sqm]'],
  visuals: (b) => [['main', b, chart('scatterChart', { Category: [col(V16, 'StoreName')], Series: [col(V16, 'Region')], X: [msr(V16, 'Floor Space sqm')], Y: [msr(V16, 'Annual Sales')], Size: [msr(V16, 'Total Staff')], Tooltips: [msr(V16, 'Sales per sqm')] }, 'Store floor space against annual sales (bubble = staff)')]],
});
const V17 = T(17, 'Pie_ExpenseClaims');
page({ no: 17, title: 'Pie', visual: 'Pie chart', sql: '17_PieChart.sql', tables: [V17],
  useFor: 'Parts of a single whole, with few (about 5) slices. Use a bar chart to compare sizes precisely.',
  measures: [[V17, 'Claimed Amount', `SUM ( ${V17}[Amount] )`, '"£"#,0']],
  wells: ['Legend: ExpenseCategory', 'Values: [Claimed Amount]'],
  visuals: (b) => [['main', b, chart('pieChart', { Category: [col(V17, 'ExpenseCategory')], Y: [msr(V17, 'Claimed Amount')] }, 'Expense claims by category', { labels: true, noAxes: true })]],
});
const V18 = T(18, 'Doughnut_BudgetByDepartment');
page({ no: 18, title: 'Doughnut', visual: 'Doughnut chart', sql: '18_DoughnutChart.sql', tables: [V18],
  useFor: 'Like a pie (parts of a whole), with the centre free for a headline number.',
  measures: [[V18, 'Total Budget', `SUM ( ${V18}[Budget] )`, '"£"#,0']],
  wells: ['Legend: Department', 'Values: [Total Budget]', 'The card in the centre: [Total Budget] (total)'],
  visuals: (b) => [['main', b, chart('donutChart', { Category: [col(V18, 'Department')], Y: [msr(V18, 'Total Budget')] }, 'Annual budget by department', { labels: true, noAxes: true })],
                   ['centreCard', { x: b.x + b.w / 2 - 90, y: b.y + b.h / 2 - 10, w: 180, h: 70 }, card(msr(V18, 'Total Budget'), null, { transparent: true })]],
});
const V19 = T(19, 'Treemap_ProductSales');
page({ no: 19, title: 'Treemap', visual: 'Treemap', sql: '19_Treemap.sql', tables: [V19],
  useFor: 'Many parts of a whole or a two-level hierarchy, where a pie would have too many slices.',
  measures: [[V19, 'Total Sales', `SUM ( ${V19}[Sales] )`, '"£"#,0']],
  wells: ['Category: Category', 'Details: SubCategory', 'Values: [Total Sales]'],
  visuals: (b) => [['main', b, chart('treemap', { Group: [col(V19, 'Category')], Details: [col(V19, 'SubCategory')], Values: [msr(V19, 'Total Sales')] }, 'Sales by category and sub-category', { labels: true, noAxes: true })]],
});

// ---- 20-21 maps
const V20 = T(20, 'ShapeMap_SalesByState');
page({ no: 20, title: 'Shape map', visual: 'Shape map', sql: '20_ShapeMap.sql', tables: [V20],
  useFor: 'Compare regions on a map by shading (choropleth), using a built-in or your own TopoJSON map.',
  manual: 'Preview visual: turn on File > Options > Preview features > "Shape map visual", restart Desktop. Default map is USA states; load a custom TopoJSON (e.g. UK counties) under Map settings.',
  measures: [[V20, 'Total Sales', `SUM ( ${V20}[Sales] )`, '"£"#,0']],
  wells: ['Location: StateName (data category: State or Province)', 'Color saturation: [Total Sales]', 'Map settings: USA: States (default)'],
  visuals: (b) => [['main', b, chart('shapeMap', { Category: [col(V20, 'StateName')], Value: [msr(V20, 'Total Sales')] }, 'Sales by US state', { noAxes: true })]],
});
const V21 = T(21, 'AzureMap_StoreLocations');
page({ no: 21, title: 'Azure Maps', visual: 'Azure Maps', sql: '21_AzureMaps.sql', tables: [V21],
  useFor: 'Plot points (bubbles) by latitude/longitude or place name, with layers such as heat maps and traffic.',
  manual: 'Needs internet and the tenant setting "Use Azure Maps visual" allowed by your admin; Desktop may ask you to accept the Azure Maps terms the first time.',
  measures: [[V21, 'Store Sales', `SUM ( ${V21}[AnnualSales] )`, '"£"#,0']],
  wells: ['Latitude: Latitude', 'Longitude: Longitude', 'Size: [Store Sales]', 'Legend: StoreFormat', 'Location left empty: Azure Maps uses EITHER a place name OR latitude/longitude'],
  visuals: (b) => [['main', b, chart('azureMap', { Series: [col(V21, 'StoreFormat')], Y: [col(V21, 'Latitude')], X: [col(V21, 'Longitude')], Size: [msr(V21, 'Store Sales')] }, 'UK stores by annual sales', { noAxes: true })]],
});

// ---- 22-24 single numbers
const V22 = T(22, 'Gauge_MonthlySales'), V22T = T(22, 'Gauge_Target');
page({ no: 22, title: 'Gauge', visual: 'Gauge', sql: '22_Gauge.sql', tables: [V22, V22T],
  useFor: 'Progress of one value towards a target within a range.',
  measures: [[V22, 'Sales To Date', `SUM ( ${V22}[Sales] )`, '"£"#,0'],
             [V22, 'Sales Target', `SUM ( ${V22T}[SalesTarget] )`, '"£"#,0'],
             [V22, 'Gauge Min', '0', '"£"#,0'],
             [V22, 'Gauge Max', '[Sales Target] * 1.25', '"£"#,0'],
             [V22, '% of Target', 'DIVIDE ( [Sales To Date], [Sales Target] )', '0.0%']],
  wells: ['Value: [Sales To Date]', 'Minimum value: [Gauge Min]', 'Maximum value: [Gauge Max]', 'Target value: [Sales Target]', 'Card: [% of Target]'],
  visuals: (b) => [['main', { ...b, h: b.h - 130 }, gauge(V22), ],
                   ['pctCard', { x: b.x, y: b.y + b.h - 118, w: b.w, h: 118 }, card(msr(V22, '% of Target'), 'December 2026 sales as % of target')]],
});
const V23 = T(23, 'Card_Orders');
page({ no: 23, title: 'Card', visual: 'Card', sql: '23_Card.sql', tables: [V23],
  useFor: 'One headline number (KPI tile). Several cards make a summary strip at the top of a report.',
  measures: [[V23, 'Total Revenue', `SUM ( ${V23}[Amount] )`, '"£"#,0'],
             [V23, 'Order Count', `COUNTROWS ( ${V23} )`, '#,0'],
             [V23, 'Average Order Value', 'DIVIDE ( [Total Revenue], [Order Count] )', '"£"#,0.00'],
             [V23, 'Distinct Customers', `DISTINCTCOUNT ( ${V23}[CustomerId] )`, '#,0']],
  wells: ['Each card - Fields: one measure'],
  visuals: (b) => {
    const w = Math.floor((b.w - 36) / 4), names = ['Total Revenue', 'Order Count', 'Average Order Value', 'Distinct Customers'];
    return names.map((m, i) => [`card${i + 1}`, { x: b.x + i * (w + 12), y: b.y, w, h: 150 }, card(msr(V23, m), m)])
      .concat([['trend', { x: b.x, y: b.y + 166, w: b.w, h: b.h - 166 }, chart('columnChart', { Category: [col(V23, 'OrderDate')], Y: [msr(V23, 'Total Revenue')] }, 'Context for the cards: revenue by order date', { sortBy: col(V23, 'OrderDate') })]]);
  },
});
const V24 = T(24, 'KPI_MonthlyRevenue');
page({ no: 24, title: 'KPI', visual: 'KPI', sql: '24_KPI.sql', tables: [V24],
  useFor: 'The latest value of a measure against its goal, with the trend behind it.',
  measures: [[V24, 'Total Revenue', `SUM ( ${V24}[Revenue] )`, '"£"#,0'],
             [V24, 'Revenue Goal', `SUM ( ${V24}[RevenueGoal] )`, '"£"#,0']],
  wells: ['Value: [Total Revenue]', 'Trend axis: RevenueMonth', 'Target: [Revenue Goal]'],
  visuals: (b) => [['main', { ...b, h: 300 }, { visualType: 'kpi', query: { queryState: { Indicator: projs([msr(V24, 'Total Revenue')]), TrendLine: projs([col(V24, 'RevenueMonth')], true), Goal: projs([msr(V24, 'Revenue Goal')]) } }, visualContainerObjects: titleObj('Revenue this month against goal') }],
                   ['detail', { ...b, y: b.y + 312, h: b.h - 312 }, chart('lineChart', { Category: [col(V24, 'RevenueMonth')], Y: [msr(V24, 'Total Revenue'), msr(V24, 'Revenue Goal')] }, 'The same data as a line chart', { sortBy: col(V24, 'RevenueMonth') })]],
});

// ---- 25-27 slicer, table, matrix
const V25 = T(25, 'Slicer_Sales');
page({ no: 25, title: 'Slicer', visual: 'Slicer', sql: '25_Slicer.sql', tables: [V25],
  useFor: 'Let the reader filter the page: lists, dropdowns and date/number range sliders.',
  measures: [[V25, 'Total Sales', `SUM ( ${V25}[Sales] )`, '"£"#,0'], [V25, 'Quantity Sold', `SUM ( ${V25}[Quantity] )`, '#,0']],
  wells: ['List slicer (vertical list): Region', 'Dropdown slicer: Product', 'Between slicer: SaleDate', 'Chart: Product by [Total Sales] (filtered by all three)'],
  visuals: (b) => [['region', { x: b.x, y: b.y, w: 260, h: 220 }, slicer(col(V25, 'Region'), 'Region (list)', 'Basic')],
                   ['product', { x: b.x, y: b.y + 232, w: 260, h: 100 }, slicer(col(V25, 'Product'), 'Product (dropdown)', 'Dropdown')],
                   ['dates', { x: b.x, y: b.y + 344, w: 260, h: 130 }, slicer(col(V25, 'SaleDate'), 'Sale date (between)', 'Between')],
                   ['chart', { x: b.x + 272, y: b.y, w: b.w - 272, h: b.h }, chart('clusteredBarChart', { Category: [col(V25, 'Product')], Y: [msr(V25, 'Total Sales')] }, 'Sales by product (try the slicers)', { sortBy: msr(V25, 'Total Sales'), dir: 'Descending', labels: true })]],
});
const V26 = T(26, 'Table_Employees');
page({ no: 26, title: 'Table', visual: 'Table', sql: '26_Table.sql', tables: [V26],
  useFor: 'Exact values and detail rows; supports totals, sorting and conditional formatting.',
  measures: [[V26, 'Employees', `COUNTROWS ( ${V26} )`, '#,0'], [V26, 'Average Salary', `AVERAGE ( ${V26}[Salary] )`, '"£"#,0']],
  wells: ['Columns: EmployeeId, EmployeeName, Department, JobTitle, StartDate, Salary (Sum, data bars), PerformanceRating'],
  visuals: (b) => [['main', b, table([col(V26, 'EmployeeId'), col(V26, 'EmployeeName'), col(V26, 'Department'), col(V26, 'JobTitle'), col(V26, 'StartDate'), sumOf(V26, 'Salary'), col(V26, 'PerformanceRating')], 'Employee list', { dataBars: sumOf(V26, 'Salary') })]],
});
const V27 = T(27, 'Matrix_Sales');
page({ no: 27, title: 'Matrix', visual: 'Matrix', sql: '27_Matrix.sql', tables: [V27],
  useFor: 'A cross-tab (pivot table): rows and columns with drill-down and subtotals.',
  measures: [[V27, 'Total Sales', `SUM ( ${V27}[Sales] )`, '"£"#,0'],
             [V27, '% of Grand Total', `DIVIDE ( [Total Sales], CALCULATE ( [Total Sales], ALLSELECTED ( ${V27} ) ) )`, '0.0%']],
  wells: ['Rows: Region > Country', 'Columns: SalesYear > Quarter', 'Values: [Total Sales], [% of Grand Total]'],
  visuals: (b) => [['main', b, matrix([col(V27, 'Region'), col(V27, 'Country')], [col(V27, 'SalesYear'), col(V27, 'Quarter')], [msr(V27, 'Total Sales'), msr(V27, '% of Grand Total')], 'Sales by region and year (use the +/- and drill buttons)')]],
});

// ---- 28-31 AI visuals, paginated
const V28 = T(28, 'KeyInfluencers_CustomerChurn');
page({ no: 28, title: 'Key influencers', visual: 'Key influencers', sql: '28_KeyInfluencers.sql', tables: [V28],
  useFor: 'Find which factors drive an outcome (why do customers churn?) and the segments most affected.',
  measures: [[V28, 'Customers', `COUNTROWS ( ${V28} )`, '#,0'],
             [V28, 'Churn Rate', `DIVIDE ( CALCULATE ( [Customers], ${V28}[Churned] = "Yes" ), [Customers] )`, '0.0%']],
  wells: ['Analyze: Churned (choose "Yes" in the visual)', 'Explain by: ContractType, PaymentMethod, TenureBand, SupportCallsBand, MonthlyCharge'],
  visuals: (b) => [['main', b, { visualType: 'keyDriversVisual', query: { queryState: { Target: projs([col(V28, 'Churned')]), ExplainBy: projs([col(V28, 'ContractType'), col(V28, 'PaymentMethod'), col(V28, 'TenureBand'), col(V28, 'SupportCallsBand'), col(V28, 'MonthlyCharge')]) } }, visualContainerObjects: titleObj('What influences customers to churn?') }]],
});
const V29 = T(29, 'DecompTree_Sales');
page({ no: 29, title: 'Decomposition tree', visual: 'Decomposition tree', sql: '29_DecompositionTree.sql', tables: [V29],
  useFor: 'Ad hoc root-cause analysis: break one measure down by any dimension, in any order.',
  measures: [[V29, 'Total Sales', `SUM ( ${V29}[Sales] )`, '"£"#,0']],
  wells: ['Analyze: [Total Sales]', 'Explain by: Region, Channel, ProductCategory, CustomerSegment', 'Click + on a bar to split it, or pick "High value" to let AI choose'],
  visuals: (b) => [['main', b, { visualType: 'decompositionTreeVisual', query: { queryState: { Analyze: projs([msr(V29, 'Total Sales')]), ExplainBy: projs([col(V29, 'Region'), col(V29, 'Channel'), col(V29, 'ProductCategory'), col(V29, 'CustomerSegment')]) } }, visualContainerObjects: titleObj('Break down total sales') }]],
});
const V30 = T(30, 'Narrative_MonthlySales');
page({ no: 30, title: 'Narrative', visual: 'Narrative', sql: '30_Narrative.sql', tables: [V30],
  useFor: 'A written summary of the numbers, so readers get the key points in words.',
  manual: 'Power BI\'s Narrative visual (Copilot) needs Copilot enabled and a Fabric/Premium capacity workspace. This page shows the no-licence alternative: a DAX-built sentence. To add the Copilot one: Insert > Narrative (Copilot) and pick "Summarise this page".',
  measures: [[V30, 'Total Sales', `SUM ( ${V30}[Sales] )`, '"£"#,0'],
             [V30, 'Sales Narrative', `VAR TotalSales = [Total Sales]
VAR FirstMonth = MIN ( ${V30}[SalesMonth] )
VAR LastMonth = MAX ( ${V30}[SalesMonth] )
VAR FirstSales = CALCULATE ( [Total Sales], ${V30}[SalesMonth] = FirstMonth )
VAR LastSales = CALCULATE ( [Total Sales], ${V30}[SalesMonth] = LastMonth )
VAR Growth = DIVIDE ( LastSales - FirstSales, FirstSales )
VAR TopRegion = MAXX ( TOPN ( 1, VALUES ( ${V30}[Region] ), [Total Sales] ), ${V30}[Region] )
VAR TopShare = DIVIDE ( CALCULATE ( [Total Sales], ${V30}[Region] = TopRegion ), TotalSales )
VAR BestMonth = MAXX ( TOPN ( 1, VALUES ( ${V30}[SalesMonth] ), [Total Sales] ), ${V30}[SalesMonth] )
RETURN
    "Sales from " & FORMAT ( FirstMonth, "mmm yyyy" ) & " to " & FORMAT ( LastMonth, "mmm yyyy" )
        & " totalled " & FORMAT ( TotalSales, "£#,0" ) & ". "
        & TopRegion & " was the strongest region with " & FORMAT ( TopShare, "0%" ) & " of sales. "
        & "Monthly sales " & IF ( Growth >= 0, "grew ", "fell " ) & FORMAT ( ABS ( Growth ), "0%" )
        & " from " & FORMAT ( FirstMonth, "mmmm" ) & " to " & FORMAT ( LastMonth, "mmmm" )
        & ", and the best month was " & FORMAT ( BestMonth, "mmmm" ) & "."`, '']],
  wells: ['Card: [Sales Narrative] (a text measure; it updates when you click a region in the chart)', 'Chart: X-axis SalesMonth, Legend Region, Y-axis [Total Sales]'],
  visuals: (b) => [['narrative', { ...b, h: 150 }, card(msr(V30, 'Sales Narrative'), 'Summary (DAX narrative)', { text: true })],
                   ['chart', { ...b, y: b.y + 162, h: b.h - 162 }, chart('lineChart', { Category: [col(V30, 'SalesMonth')], Series: [col(V30, 'Region')], Y: [msr(V30, 'Total Sales')] }, 'Monthly sales by region', { sortBy: col(V30, 'SalesMonth') })]],
});
const V31 = T(31, 'Paginated_InvoiceReport');
page({ no: 31, title: 'Paginated report', visual: 'Paginated report', sql: '31_PaginatedReport.sql', tables: [V31],
  useFor: 'Pixel-perfect, printable, multi-page output (invoices, statements) where every row must print.',
  manual: 'Paginated reports are built in Power BI Report Builder, not Desktop: open paginated\\InvoiceList.rdl, check the data source, preview, then publish to a workspace. To show it inside this report: publish both, then Insert > Paginated report visual and pick InvoiceList.',
  measures: [[V31, 'Invoice Total', `SUM ( ${V31}[LineTotal] )`, '"£"#,0.00'], [V31, 'Invoices', `DISTINCTCOUNT ( ${V31}[InvoiceNo] )`, '#,0']],
  wells: ['This preview table: InvoiceNo, InvoiceDate, CustomerName, Product, Quantity, UnitPrice, LineTotal', 'Paginated report: paginated\\InvoiceList.rdl (same view, grouped by invoice, page break per invoice)'],
  visuals: (b) => [['main', b, table([col(V31, 'InvoiceNo'), col(V31, 'InvoiceDate'), col(V31, 'CustomerName'), col(V31, 'Product'), col(V31, 'Quantity'), col(V31, 'UnitPrice'), sumOf(V31, 'LineTotal')], 'Invoice lines (the data behind the paginated report)')]],
});

// ---- 32-35 new slicers and image
const V32 = T(32, 'ButtonSlicer_SeasonalSales');
page({ no: 32, title: 'Button slicer', visual: 'Button slicer', sql: '32_ButtonSlicer.sql', tables: [V32],
  useFor: 'A few choices shown as large, styled buttons/tiles: great for touch screens and landing pages.',
  measures: [[V32, 'Total Sales', `SUM ( ${V32}[Sales] )`, '"£"#,0']],
  wells: ['Button slicer Field: Season (sorted by SeasonOrder)', 'Chart: Product by [Total Sales]'],
  visuals: (b) => [['slicer', { ...b, h: 110 }, { visualType: 'advancedSlicerVisual', query: { queryState: { Values: projs([col(V32, 'Season')], true) } }, objects: { value: [{ properties: { show: lit('true'), fontColor: colour('#0F1B2D'), fontSize: lit('14D'), horizontalAlignment: str('center') } }], layout: [{ properties: { orientation: lit('2D'), maxTiles: lit('4D') } }] }, visualContainerObjects: titleObj('Pick a season') }],
                   ['chart', { ...b, y: b.y + 122, h: b.h - 122 }, chart('clusteredBarChart', { Category: [col(V32, 'Product')], Y: [msr(V32, 'Total Sales')] }, 'Sales by product', { sortBy: msr(V32, 'Total Sales'), dir: 'Descending', labels: true })]],
});
const V33 = T(33, 'ListSlicer_StoreSales');
page({ no: 33, title: 'List slicer', visual: 'List slicer', sql: '33_ListSlicer.sql', tables: [V33],
  useFor: 'A modern, searchable list with hierarchy (Region > City) and richer formatting than the classic slicer.',
  measures: [[V33, 'Total Sales', `SUM ( ${V33}[Sales] )`, '"£"#,0']],
  wells: ['List slicer Field: Region, City (hierarchy)', 'Chart: X-axis SalesMonth, Y-axis [Total Sales]'],
  visuals: (b) => [['slicer', { x: b.x, y: b.y, w: 280, h: b.h }, { visualType: 'listSlicer', query: { queryState: { Values: projs([col(V33, 'Region'), col(V33, 'City')], true) } }, visualContainerObjects: titleObj('Region and city') }],
                   ['chart', { x: b.x + 292, y: b.y, w: b.w - 292, h: b.h }, chart('columnChart', { Category: [col(V33, 'SalesMonth')], Y: [msr(V33, 'Total Sales')] }, 'Monthly sales for the selection', { sortBy: col(V33, 'SalesMonth') })]],
});
const V34 = T(34, 'InputSlicer_Customers');
page({ no: 34, title: 'Input slicer', visual: 'Input slicer', sql: '34_InputSlicer.sql', tables: [V34],
  useFor: 'Free-text search: type part of a name or code to filter (no long list to scroll).',
  measures: [[V34, 'Customers', `COUNTROWS ( ${V34} )`, '#,0'], [V34, 'Lifetime Spend', `SUM ( ${V34}[LifetimeSpend] )`, '"£"#,0.00']],
  wells: ['Input slicer Field: CustomerName (try typing "khan" or "Ava")', 'Table: CustomerId, CustomerName, City, Email, LifetimeSpend'],
  visuals: (b) => [['slicer', { ...b, h: 100 }, { visualType: 'textSlicer', query: { queryState: { Values: projs([col(V34, 'CustomerName')], true) } }, visualContainerObjects: titleObj('Search customers') }],
                   ['table', { ...b, y: b.y + 112, h: b.h - 112 }, table([col(V34, 'CustomerId'), col(V34, 'CustomerName'), col(V34, 'City'), col(V34, 'Email'), sumOf(V34, 'LifetimeSpend')], 'Customers')]],
});
const V35 = T(35, 'Image_ProductRatings');
page({ no: 35, title: 'Image', visual: 'Image', sql: '35_Image.sql', tables: [V35],
  useFor: 'Static pictures (logos, diagrams). For a picture per row, use a DAX/column with Data category = Image URL.',
  measures: [[V35, 'Average Rating', `AVERAGE ( ${V35}[Rating] )`, '0.0'], [V35, 'Reviews', `COUNTROWS ( ${V35} )`, '#,0'],
             [V35, 'Rating Stars', `VAR Stars = ROUND ( [Average Rating], 0 )
VAR Shapes =
    CONCATENATEX (
        GENERATESERIES ( 1, 5 ),
        "<polygon transform='translate(" & ( [Value] - 1 ) * 22 & ",0)' points='10,1 12.9,7 19.5,7.6 14.5,12 16,18.5 10,15 4,18.5 5.5,12 0.5,7.6 7.1,7' fill='"
            & IF ( [Value] <= Stars, "orange", "lightgrey" ) & "'/>",
        ""
    )
RETURN
    IF ( NOT ISBLANK ( Stars ),
        "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='110' height='20'>" & Shapes & "</svg>" )`, '', { dataCategory: 'ImageUrl' }]],
  wells: ['Image visual: StaticResources/RegisteredResources/ShowcaseLogo.png (Format > Image)', 'Table: Product, [Rating Stars] (Data category = Image URL), [Average Rating], [Reviews]'],
  visuals: (b) => [['logo', { x: b.x, y: b.y, w: 440, h: 240 }, image('ShowcaseLogo.png')],
                   ['table', { x: b.x + 452, y: b.y, w: b.w - 452, h: b.h }, table([col(V35, 'Product'), msr(V35, 'Rating Stars'), msr(V35, 'Average Rating'), msr(V35, 'Reviews')], 'DAX-generated SVG images in a table', { rowHeight: true })]],
});

// ---- 36-38 visuals that need sign-in / licences: data + instructions
const V36 = T(36, 'ArcGIS_Incidents');
page({ no: 36, title: 'ArcGIS', visual: 'ArcGIS for Power BI', sql: '36_ArcGIS.sql', tables: [V36],
  useFor: 'Advanced mapping: heat maps, clustering, drive-time areas and demographic reference layers.',
  manual: 'Add by hand: Visualizations pane > ArcGIS for Power BI, sign in (ArcGIS account, or continue with standard maps), then drag the fields listed on the right. Your Power BI admin must allow ArcGIS (tenant setting).',
  measures: [[V36, 'Incidents', `COUNTROWS ( ${V36} )`, '#,0']],
  wells: ['Location: Town', 'Latitude: Latitude', 'Longitude: Longitude', 'Size: [Incidents]', 'Color: Severity', 'Try: Layers > Heat map, then Reference layer > Demographics'],
  visuals: (b) => [['table', b, table([col(V36, 'Town'), col(V36, 'Severity'), col(V36, 'Latitude'), col(V36, 'Longitude'), col(V36, 'ReportedOn')], 'Incident data ready for the ArcGIS visual (add it in this space)')]],
});
const V37 = T(37, 'PowerApps_CustomerFeedback');
page({ no: 37, title: 'Power Apps', visual: 'Power Apps for Power BI', sql: '37_PowerApps.sql', tables: [V37],
  useFor: 'Write-back and actions from a report: embed a canvas app that receives the selected rows.',
  manual: 'Add by hand: Visualizations pane > Power Apps for Power BI, add the fields, sign in, then "Create new" (builds an app with a gallery of PowerBIIntegration.Data) or "Choose app". Needs a Power Apps licence; to write back to SQL the app needs a SQL connection (on-premises data gateway for this server).',
  measures: [[V37, 'Feedback Count', `COUNTROWS ( ${V37} )`, '#,0'], [V37, 'Average Rating', `AVERAGE ( ${V37}[Rating] )`, '0.0']],
  wells: ['Power Apps data: FeedbackId, CustomerName, Rating, Comment, FollowUpStatus', 'App idea: select a row, type a follow-up note, Patch() it into FollowUpNote'],
  visuals: (b) => [['table', b, table([col(V37, 'FeedbackId'), col(V37, 'ReceivedOn'), col(V37, 'CustomerName'), col(V37, 'Rating'), col(V37, 'Comment'), col(V37, 'FollowUpStatus')], 'Feedback the app would act on (add the Power Apps visual in this space)')]],
});
const V38 = T(38, 'PowerAutomate_OverdueInvoices');
page({ no: 38, title: 'Power Automate', visual: 'Power Automate for Power BI', sql: '38_PowerAutomate.sql', tables: [V38],
  useFor: 'A button that runs a flow with the rows the reader has filtered (send reminders, create tasks).',
  manual: 'Add by hand: Visualizations pane > Power Automate for Power BI, add the fields, then More options > Edit > New > Instant cloud flow (e.g. "For each" row, send an email to ContactEmail). Needs a Power Automate licence; the button runs in the service or Desktop once signed in.',
  measures: [[V38, 'Amount Due', `SUM ( ${V38}[AmountDue] )`, '"£"#,0.00'], [V38, 'Overdue Invoices', `COUNTROWS ( ${V38} )`, '#,0']],
  wells: ['Power Automate data: InvoiceNo, CustomerName, ContactEmail, AmountDue, DaysOverdue', 'Flow: Apply to each > Send an email (V2) to ContactEmail'],
  visuals: (b) => [['table', b, table([col(V38, 'InvoiceNo'), col(V38, 'CustomerName'), col(V38, 'ContactEmail'), col(V38, 'DueDate'), col(V38, 'DaysOverdue'), sumOf(V38, 'AmountDue')], 'Overdue invoices the flow would chase (add the Power Automate button in this space)')]],
});

/* ============================================================== unique measure names */
const escRe = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const p of PAGES) {
  const names = p.measures.map(m => m[1]);
  const map = Object.fromEntries(names.map(n => [n, `${n} (${pad(p.no)})`]));
  for (const m of p.measures) RENAME[`${m[0]}|${m[1]}`] = map[m[1]];
  // longest first so [Total Sales] is not touched by a rename of [Sales]
  const order = [...names].sort((a, b) => b.length - a.length);
  const fix = (text) => order.reduce((t, n) => t.replace(new RegExp(`(?<![\\w}'])\\[${escRe(n)}\\]`, 'g'), `[${map[n]}]`), text);
  for (const m of p.measures) { m[1] = map[m[1]]; m[2] = fix(m[2]); }
  p.wells = p.wells.map(fix);
}
{ const all = PAGES.flatMap(p => p.measures.map(m => m[1])); const dup = all.filter((n, i) => all.indexOf(n) !== i); if (dup.length) throw new Error('Duplicate measure names: ' + dup.join(', ')); }

/* ============================================================== visual builders */
function projs(fields, active) {
  return { projections: fields.map((f) => {
    const e = f.Column ?? f.Measure ?? f.Aggregation?.Expression?.Column;
    const entity = e.Expression.SourceRef.Entity, prop = e.Property;
    const queryRef = f.Aggregation ? `Sum(${entity}.${prop})` : `${entity}.${prop}`;
    const short = f._short && f._short !== prop ? f._short : null;
    const field = { ...f }; delete field._short;
    return { field, queryRef, nativeQueryRef: f.Aggregation ? `Sum of ${prop}` : prop, ...(short ? { displayName: short } : {}), ...(active ? { active: true } : {}) };
  }) };
}
const sumOf = (t, c) => ({ Aggregation: { Expression: { Column: { Expression: { SourceRef: { Entity: t } }, Property: c } }, Function: 0 } });
function titleObj(text) {
  return {
    title: [{ properties: { show: lit(text ? 'true' : 'false'), ...(text ? { text: str(text) } : {}) } }],
  };
}
function chart(type, roles, title, o = {}) {
  const queryState = {};
  for (const [role, fields] of Object.entries(roles)) queryState[role] = projs(fields, ['Category', 'Group'].includes(role));
  const objects = {};
  if (!o.noAxes) {
    objects.categoryAxis = [{ properties: { showAxisTitle: lit('false'), ...(o.categorical ? { axisType: str('Categorical') } : {}) } }];
    objects.valueAxis = [{ properties: { showAxisTitle: lit('false') } }];
  }
  if (roles.Series || (roles.Y && roles.Y.length > 1) || roles.Y2) objects.legend = [{ properties: { show: lit('true'), position: str('Top') } }];
  if (o.labels) objects.labels = [{ properties: { show: lit('true') } }];
  return {
    visualType: type,
    query: { queryState, ...(o.sortBy ? { sortDefinition: { sort: [{ field: o.sortBy, direction: o.dir ?? 'Ascending' }], isDefaultSort: true } } : {}) },
    objects,
    visualContainerObjects: titleObj(title),
    drillFilterOtherVisuals: true,
  };
}
function card(field, title, o = {}) {
  return {
    visualType: 'card',
    query: { queryState: { Values: projs([field]) } },
    objects: {
      labels: [{ properties: { fontSize: lit(o.text ? '13D' : '26D'), color: colour('#0F1B2D') } }],
      categoryLabels: [{ properties: { show: lit('false') } }],
      ...(o.text ? { wordWrap: [{ properties: { show: lit('true') } }] } : {}),
    },
    visualContainerObjects: {
      ...titleObj(title),
      ...(o.transparent ? { background: [{ properties: { show: lit('false') } }], border: [{ properties: { show: lit('false') } }] } : {}),
    },
    drillFilterOtherVisuals: true,
  };
}
function gauge(t) {
  return {
    visualType: 'gauge',
    query: { queryState: { Y: projs([msr(t, 'Sales To Date')]), MinValue: projs([msr(t, 'Gauge Min')]), MaxValue: projs([msr(t, 'Gauge Max')]), TargetValue: projs([msr(t, 'Sales Target')]) } },
    objects: { dataPoint: [{ properties: { fill: colour('#1F68DD'), target: colour('#C8102E') } }] },
    visualContainerObjects: titleObj('December 2026 sales to date against target'),
    drillFilterOtherVisuals: true,
  };
}
function slicer(field, title, mode) {
  return {
    visualType: 'slicer',
    query: { queryState: { Values: projs([field], true) } },
    objects: { data: [{ properties: { mode: str(mode) } }], header: [{ properties: { show: lit('false') } }] },
    visualContainerObjects: titleObj(title),
  };
}
function table(fields, title, o = {}) {
  const objects = { total: [{ properties: { totals: lit('true') } }], columnHeaders: [{ properties: { wordWrap: lit('true') } }] };
  if (o.dataBars) {
    const p = projs([o.dataBars]).projections[0];
    objects.values = [{ properties: { dataBars: { positiveColor: colour('#9CC3F5'), negativeColor: colour('#F5A3A3'), axisColor: colour('#3D4A5C'), reverseDirection: lit('false'), hideText: lit('false') } }, selector: { metadata: p.queryRef } }];
  }
  return { visualType: 'tableEx', query: { queryState: { Values: projs(fields) } }, objects, visualContainerObjects: titleObj(title), drillFilterOtherVisuals: true };
}
function matrix(rows, cols, values, title) {
  return {
    visualType: 'pivotTable',
    query: { queryState: { Rows: projs(rows, true), Columns: projs(cols, true), Values: projs(values) } },
    objects: { subTotals: [{ properties: { rowSubtotals: lit('true'), columnSubtotals: lit('true') } }] },
    visualContainerObjects: titleObj(title),
    drillFilterOtherVisuals: true,
  };
}
function image(file) {
  return {
    visualType: 'image',
    objects: {
      general: [{ properties: { imageUrl: { expr: { ResourcePackageItem: { PackageName: 'RegisteredResources', PackageType: 1, ItemName: file } } } } }],
      imageScaling: [{ properties: { imageScalingType: str('Fit') } }],
    },
  };
}
// textbox: paragraphs = [[run, run], ...]; run = string or [text, style]
function textbox(paragraphs, o = {}) {
  return {
    visualType: 'textbox',
    objects: { general: [{ properties: { paragraphs: paragraphs.map(p => ({ textRuns: p.map(r => typeof r === 'string' ? { value: r } : { value: r[0], ...(r[1] ? { textStyle: r[1] } : {}) }) })) } }] },
    visualContainerObjects: o.plain ? { background: [{ properties: { show: lit('false') } }], border: [{ properties: { show: lit('false') } }] } : {},
  };
}
const H1 = { fontWeight: 'bold', fontSize: '20pt', color: '#0F1B2D' };
const H3 = { fontWeight: 'bold', fontSize: '11pt', color: '#0F1B2D' };
const BODY = { fontSize: '10pt', color: '#3D4A5C' };
const WARN = { fontSize: '10pt', color: '#B35C00' };
const MONO = { fontFamily: 'Consolas', fontSize: '9pt', color: '#0F1B2D' };

/* ============================================================== read columns from SQL Server */
const allTables = ['v00_Contents_VisualCatalogue', ...PAGES.flatMap(p => p.tables)];
writeCatalogueSql();
const raw = execFileSync('sqlcmd', ['-S', SERVER, '-E', '-C', '-d', DATABASE, '-h', '-1', '-W', '-s', '|', '-Q',
  "SET NOCOUNT ON; SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME LIKE 'v[0-9][0-9][_]%' ORDER BY TABLE_NAME, ORDINAL_POSITION"], { encoding: 'utf8' });
const columns = {};
for (const line of raw.split(/\r?\n/)) {
  const [t, c, ty] = line.split('|').map(s => s && s.trim());
  if (t && c && ty) (columns[t] ??= []).push([c, ty]);
}
for (const t of allTables) if (!columns[t]) throw new Error(`Table ${t} not found in ${DATABASE}: run deploy.ps1 first`);
// a measure may not share its name with a column of the same table
const clashes = PAGES.flatMap(p => p.measures).filter(([t, m]) => columns[t].some(([c]) => c.toLowerCase() === m.toLowerCase())).map(([t, m]) => `${t}[${m}]`);
if (clashes.length) throw new Error('Measure names clash with columns: ' + clashes.join(', '));

/* ============================================================== semantic model (TMDL) */
const sm = `${NAME}.SemanticModel`;
const typeOf = (sqlType) => ({ int: 'int64', bigint: 'int64', smallint: 'int64', tinyint: 'int64', bit: 'boolean', date: 'dateTime', datetime: 'dateTime', datetime2: 'dateTime', decimal: 'double', numeric: 'double', float: 'double', money: 'double' }[sqlType] ?? 'string');
const SORT_BY = { [`${T(2, 'StackedColumn_Headcount')}.Grade`]: 'GradeOrder', [`${T(5, 'PctStackedBar_SupportTickets')}.Priority`]: 'PriorityOrder', [`${V14}.Step`]: 'StepOrder', [`${V15S}.Stage`]: 'StageOrder', [`${V32}.Season`]: 'SeasonOrder' };
const CATEGORY = { [`${V20}.StateName`]: 'StateOrProvince', [`${V21}.City`]: 'City', [`${V21}.Latitude`]: 'Latitude', [`${V21}.Longitude`]: 'Longitude', [`${V36}.Town`]: 'City', [`${V36}.Latitude`]: 'Latitude', [`${V36}.Longitude`]: 'Longitude' };
const SUMMARIZE = { [`${V26}.Salary`]: 'sum', [`${V31}.LineTotal`]: 'sum', [`${V34}.LifetimeSpend`]: 'sum', [`${V38}.AmountDue`]: 'sum', [`${V21}.Latitude`]: 'none', [`${V21}.Longitude`]: 'none' };

function formatFor(name, type, sqlType) {
  if (type === 'dateTime') return /Month$/.test(name) ? 'mmm yyyy' : 'dd mmm yyyy';
  if (/Latitude|Longitude/.test(name)) return '0.000000';
  if (sqlType === 'decimal') return '#,0.00';
  if (type === 'int64') return /Id$|Year$|No$|Order$|Number$/.test(name) ? '0' : '#,0';
  return null;
}
function tableTmdl(name) {
  const cols = columns[name];
  const ms = PAGES.flatMap(p => p.measures).filter(m => m[0] === name);
  const lines = [`table ${q(name)}`, `    lineageTag: ${guid('t-' + name)}`, ''];
  for (const [m, expr, fmt, extra] of ms.map(x => x.slice(1))) {
    const multi = expr.includes('\n');
    lines.push(multi ? `    measure ${q(m)} =\n${expr.split('\n').map(l => '            ' + l).join('\n')}` : `    measure ${q(m)} = ${expr}`);
    if (fmt) lines.push(`        formatString: ${fmt}`);
    if (extra?.dataCategory) lines.push(`        dataCategory: ${extra.dataCategory}`);
    lines.push(`        lineageTag: ${guid('m-' + name + m)}`, '');
  }
  for (const [c, sqlType] of cols) {
    const type = typeOf(sqlType), key = `${name}.${c}`, fmt = formatFor(c, type, sqlType);
    lines.push(`    column ${q(c)}`, `        dataType: ${type}`);
    if (fmt) lines.push(`        formatString: ${fmt}`);
    if (SORT_BY[key]) lines.push(`        sortByColumn: ${q(SORT_BY[key])}`);
    if (CATEGORY[key]) lines.push(`        dataCategory: ${CATEGORY[key]}`);
    lines.push(`        lineageTag: ${guid(key)}`, `        summarizeBy: ${SUMMARIZE[key] ?? 'none'}`, `        sourceColumn: ${c}`, '', '        annotation SummarizationSetBy = Automatic', '');
  }
  lines.push(`    partition ${q(name)} = m`, '        mode: import', '        source =', '                let',
    '                    Source = Sql.Database(SqlServer, SqlDatabase),',
    `                    Data = Source{[Schema="dbo", Item="${name}"]}[Data]`, '                in', '                    Data', '',
    '    annotation PBI_ResultType = Table', '');
  return tabs(lines.join('\n'));
}

write(`${sm}/definition.pbism`, { $schema: `${S}/item/semanticModel/definitionProperties/1.0.0/schema.json`, version: '4.2', settings: {} });
write(`${sm}/.platform`, { $schema: `${S}/gitIntegration/platformProperties/2.0.0/schema.json`, metadata: { type: 'SemanticModel', displayName: NAME }, config: { version: '2.0', logicalId: guid('sm') } });
write(`${sm}/definition/database.tmdl`, tabs(`database\n    compatibilityLevel: 1600\n`));
write(`${sm}/definition/model.tmdl`, tabs(`model Model
    culture: en-GB
    defaultPowerBIDataSourceVersion: powerBI_V3
    sourceQueryCulture: en-GB
    dataAccessOptions
        legacyRedirects
        returnErrorValuesAsNull

annotation __PBI_TimeIntelligenceEnabled = 0

annotation PBI_QueryOrder = ${JSON.stringify(['SqlServer', 'SqlDatabase', ...allTables])}

${allTables.map(t => `ref table ${q(t)}`).join('\n')}
`));
write(`${sm}/definition/cultures/en-GB.tmdl`, tabs(`cultureInfo en-GB\n`));
write(`${sm}/definition/expressions.tmdl`, tabs(`expression SqlServer = "${SERVER.replace(/\\/g, '\\')}" meta [IsParameterQuery=true, Type="Text", IsParameterQueryRequired=true]
    lineageTag: ${guid('p-server')}

    annotation PBI_ResultType = Text

expression SqlDatabase = "${DATABASE}" meta [IsParameterQuery=true, Type="Text", IsParameterQueryRequired=true]
    lineageTag: ${guid('p-db')}

    annotation PBI_ResultType = Text
`));
fs.rmSync(path.join(root, sm, 'definition', 'tables'), { recursive: true, force: true });
for (const t of allTables) write(`${sm}/definition/tables/${t}.tmdl`, tableTmdl(t));
const rels = PAGES.flatMap(p => p.relationships ?? []);
write(`${sm}/definition/relationships.tmdl`, tabs(rels.map(([ft, fc, tt, tc]) => `relationship ${guid(`r-${ft}-${fc}-${tt}`)}\n    fromColumn: ${q(ft)}.${q(fc)}\n    toColumn: ${q(tt)}.${q(tc)}\n`).join('\n')));

/* ============================================================== report (PBIR) */
const rp = `${NAME}.Report`;
write(`${NAME}.pbip`, { $schema: `${S}/pbip/pbipProperties/1.0.0/schema.json`, version: '1.0', artifacts: [{ report: { path: rp } }], settings: { enableAutoRecovery: true } });
write(`${rp}/.platform`, { $schema: `${S}/gitIntegration/platformProperties/2.0.0/schema.json`, metadata: { type: 'Report', displayName: NAME }, config: { version: '2.0', logicalId: guid('report') } });
write(`${rp}/definition.pbir`, { $schema: `${S}/item/report/definitionProperties/2.0.0/schema.json`, version: '4.0', datasetReference: { byPath: { path: `../${sm}` } } });

const solid = (c) => ({ solid: { color: c } });
write(`${rp}/StaticResources/RegisteredResources/ShowcaseTheme.json`, {
  name: 'Visual Showcase',
  dataColors: ['#1F68DD', '#E8710A', '#0A7D3C', '#8A3FFC', '#C8102E', '#00838F', '#F2A900', '#3B3FB6', '#6B7A8F'],
  foreground: '#0F1B2D', foregroundNeutralSecondary: '#3D4A5C', background: '#FFFFFF', tableAccent: '#1F68DD',
  good: '#0A7D3C', bad: '#C8102E', neutral: '#F2A900',
  textClasses: { title: { fontFace: 'Segoe UI Semibold', fontSize: 13, color: '#0F1B2D' }, label: { fontFace: 'Segoe UI', fontSize: 10, color: '#3D4A5C' }, callout: { fontFace: 'Segoe UI', fontSize: 26, color: '#0F1B2D' } },
  visualStyles: {
    page: { '*': { background: [{ color: solid('#EEF0F3'), transparency: 0 }], outspace: [{ color: solid('#EEF0F3') }] } },
    '*': { '*': { background: [{ show: true, color: solid('#FFFFFF'), transparency: 0 }], border: [{ show: true, color: solid('#D9DEE5'), radius: 10 }], padding: [{ top: 8, bottom: 8, left: 12, right: 12 }], title: [{ show: true, fontColor: solid('#0F1B2D'), fontSize: 13 }] } },
  },
});
fs.mkdirSync(path.join(root, rp, 'StaticResources/RegisteredResources'), { recursive: true });
fs.copyFileSync(path.join(root, 'assets/ShowcaseLogo.png'), path.join(root, rp, 'StaticResources/RegisteredResources/ShowcaseLogo.png'));

const rv = { visual: '2.4.0', page: '2.0.0', report: '3.0.0' };
write(`${rp}/definition/version.json`, { $schema: `${S}/item/report/definition/versionMetadata/1.0.0/schema.json`, version: '2.0.0' });
write(`${rp}/definition/report.json`, {
  $schema: `${S}/item/report/definition/report/3.0.0/schema.json`,
  themeCollection: { customTheme: { name: 'ShowcaseTheme.json', reportVersionAtImport: rv, type: 'RegisteredResources' } },
  resourcePackages: [{ name: 'RegisteredResources', type: 'RegisteredResources', items: [
    { name: 'ShowcaseTheme.json', path: 'ShowcaseTheme.json', type: 'CustomTheme' },
    { name: 'ShowcaseLogo.png', path: 'ShowcaseLogo.png', type: 'Image' }] }],
  settings: { useStylableVisualContainerHeader: true, defaultDrillFilterOtherVisuals: true, allowChangeFilterTypes: true, useEnhancedTooltips: true },
});

const pagesDir = path.join(root, rp, 'definition', 'pages');
fs.rmSync(pagesDir, { recursive: true, force: true });
let z = 0;
const strip = (o) => JSON.parse(JSON.stringify(o, (k, v) => (k === '_short' ? undefined : v)));
const writeVisual = (pageName, id, b, body) => write(`${rp}/definition/pages/${pageName}/visuals/${id}/visual.json`, strip({
  $schema: `${S}/item/report/definition/visualContainer/2.4.0/schema.json`,
  name: id, position: { x: Math.round(b.x), y: Math.round(b.y), z: (z += 100), height: Math.round(b.h), width: Math.round(b.w), tabOrder: z }, visual: body,
}));
const writePage = (name, displayName) => write(`${rp}/definition/pages/${name}/page.json`, {
  $schema: `${S}/item/report/definition/page/2.0.0/schema.json`, name, displayName, displayOption: 'FitToPage', height: 720, width: 1280,
});
const pageId = (p) => `p${pad(p.no)}_${p.title.replace(/[^A-Za-z0-9]/g, '')}`;

// ---- Contents page
const CONTENTS = 'p00_Contents';
writePage(CONTENTS, '00 Contents');
writeVisual(CONTENTS, 'header', { x: 16, y: 8, w: 1248, h: 92 }, textbox([
  [['Power BI visual showcase', H1]],
  [['One page per visual. Each page has its own SQL table(s) in database PowerBIShowcase (dbo.vNN_...), the script that builds them (sql\\NN_*.sql), and its DAX measures in the same model table. The panel on the right of every page lists the field wells and the DAX.', BODY]],
], { plain: true }));
const C = 'v00_Contents_VisualCatalogue';
writeVisual(CONTENTS, 'catalogue', { x: 16, y: 108, w: 1248, h: 600 }, table(
  [col(C, 'PageNo'), col(C, 'Visual'), col(C, 'BestFor'), col(C, 'SqlScript'), col(C, 'SqlTables'), col(C, 'DaxMeasures'), col(C, 'ManualStep')], 'Visual catalogue (also in SQL: dbo.v00_Contents_VisualCatalogue)'));

// ---- one page per visual
const MAIN = { x: 16, y: 104, w: 884, h: 604 };
for (const p of PAGES) {
  const id = pageId(p);
  writePage(id, `${pad(p.no)} ${p.title}`);
  writeVisual(id, 'header', { x: 16, y: 8, w: 1248, h: 88 }, textbox([
    [[`${pad(p.no)}  ${p.visual}`, H1]],
    [['Use it for: ', H3], [p.useFor, BODY]],
    ...(p.manual ? [[['Manual step: ', { ...H3, color: '#B35C00' }], [p.manual, WARN]]] : []),
  ], { plain: true }));
  for (const [vid, box, body] of p.visuals(MAIN)) writeVisual(id, vid, box, body);
  const notes = [
    [['How this page is built', H3]],
    [['SQL script: ', H3], [`sql\\${p.sql}`, MONO]],
    [['SQL / model tables:', H3]],
    ...p.tables.map(t => [[`  dbo.${t}`, MONO]]),
    [['Field wells:', H3]],
    ...p.wells.map(w => [[`  ${w}`, BODY]]),
    [['DAX measures:', H3]],
    ...p.measures.flatMap(([t, m, e]) => [[[`${m} =`, { ...MONO, fontWeight: 'bold' }]], ...e.split('\n').map(l => [[`    ${l}`, MONO]])]),
  ];
  writeVisual(id, 'howItIsBuilt', { x: 912, y: 104, w: 352, h: 604 }, textbox(notes));
}
write(`${rp}/definition/pages/pages.json`, {
  $schema: `${S}/item/report/definition/pagesMetadata/1.0.0/schema.json`,
  pageOrder: [CONTENTS, ...PAGES.map(pageId)], activePageName: CONTENTS,
});

/* ============================================================== catalogue SQL (Contents page) */
function writeCatalogueSql() {
  const esc = (s) => String(s ?? '').replace(/'/g, "''");
  const rows = PAGES.map(p => `    (${p.no}, N'${esc(`${pad(p.no)} ${p.title}`)}', N'${esc(p.visual)}', N'${esc(p.useFor)}', N'sql\\${esc(p.sql)}', N'${esc(p.tables.map(t => 'dbo.' + t).join(', '))}', N'${esc(p.measures.map(m => m[1]).join(', '))}', ${p.manual ? `N'${esc(p.manual)}'` : 'NULL'})`);
  const sql = `/* 39  Visual catalogue - the data for the "00 Contents" page.
   GENERATED by powerbi\\build-pbip.js from its PAGES list: edit that, not this file.  */
DROP TABLE IF EXISTS dbo.v00_Contents_VisualCatalogue;
CREATE TABLE dbo.v00_Contents_VisualCatalogue (
    PageNo      int            NOT NULL PRIMARY KEY,
    PageName    nvarchar(60)   NOT NULL,
    Visual      nvarchar(60)   NOT NULL,
    BestFor     nvarchar(300)  NOT NULL,
    SqlScript   nvarchar(100)  NOT NULL,
    SqlTables   nvarchar(400)  NOT NULL,
    DaxMeasures nvarchar(400)  NOT NULL,
    ManualStep  nvarchar(600)  NULL
);
INSERT dbo.v00_Contents_VisualCatalogue (PageNo, PageName, Visual, BestFor, SqlScript, SqlTables, DaxMeasures, ManualStep) VALUES
${rows.join(',\n')};
GO
`;
  const file = path.join(root, '..', 'sql', '39_VisualCatalogue.sql');
  fs.writeFileSync(file, sql, 'utf8');
  execFileSync('sqlcmd', ['-S', SERVER, '-E', '-C', '-b', '-f', '65001', '-d', DATABASE, '-i', file], { stdio: 'inherit' });
}

/* ============================================================== docs/PAGES.md (programmer reference) */
{
  const imgDir = path.join(root, '..', 'docs', 'images');
  const images = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter(f => /^\d\d .*\.(jpe?g|png)$/i.test(f)) : [];
  const md = ['# Page reference', '', 'GENERATED by `powerbi/build-pbip.js` - one section per report page: a screenshot of the page (click it for full size), SQL script, tables, field wells and DAX. Screenshots live in [docs/images](images/) and are named `NN <visual>.jpg`.', ''];
  for (const p of PAGES) {
    md.push(`## ${pad(p.no)} ${p.visual}`, '');
    const img = images.find(f => f.startsWith(pad(p.no) + ' '));
    if (img) { const u = 'images/' + encodeURIComponent(img); md.push(`[![${p.visual} page](${u})](${u})`, ''); }
    md.push(`**Use it for:** ${p.useFor}`, '');
    if (p.manual) md.push(`**Manual step:** ${p.manual}`, '');
    md.push(`**SQL script:** [sql/${p.sql}](../sql/${p.sql})  `, `**Tables:** ${p.tables.map(t => '`dbo.' + t + '`').join(', ')}`, '');
    if (p.relationships) md.push('**Relationships:** ' + p.relationships.map(([a, b, c, d]) => `\`${a}[${b}]\` → \`${c}[${d}]\``).join(', '), '');
    md.push('**Field wells:**', '', ...p.wells.map(w => `- ${w}`), '', '**DAX measures:**', '', '```dax');
    for (const [t, m, e] of p.measures) md.push(`${q(t)}[${m}] =`, ...e.split('\n').map(l => '    ' + l), '');
    md.push('```', '');
  }
  fs.mkdirSync(path.join(root, '..', 'docs'), { recursive: true });
  fs.writeFileSync(path.join(root, '..', 'docs', 'PAGES.md'), md.join('\n'), 'utf8');
}

console.log(`Power BI project written to ${root} (${PAGES.length} visual pages + contents)`);
