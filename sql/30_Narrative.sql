/* 30  Narrative
   Page "30 Narrative"  ->  table dbo.v30_Narrative_MonthlySales
   Monthly sales by region. The page shows a DAX-built sentence ([Sales Narrative]) that works
   with no licence, next to the chart it describes. Power BI's own Narrative visual
   (Copilot) writes a summary for you but needs Copilot / Fabric capacity: see the README.
   Visual fields: chart X = SalesMonth, Legend = Region, Y = [Sales]; card = [Sales Narrative]  */
DROP TABLE IF EXISTS dbo.v30_Narrative_MonthlySales;
CREATE TABLE dbo.v30_Narrative_MonthlySales (
    Id         int IDENTITY PRIMARY KEY,
    SalesMonth date          NOT NULL,
    Region     nvarchar(20)  NOT NULL,
    Sales      decimal(12,2) NOT NULL
);
INSERT dbo.v30_Narrative_MonthlySales (SalesMonth, Region, Sales)
SELECT DATEADD(month, n.n - 1, CAST('2026-01-01' AS date)), r.Region,
       (r.Base + r.Trend * n.n) * (85 + ABS(CHECKSUM(NEWID())) % 30) / 100.0
FROM (SELECT TOP (12) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) n
CROSS JOIN (VALUES (N'North',80000,1500),(N'South',95000,-1000),(N'East',60000,4000),(N'West',70000,500)) r(Region, Base, Trend);
GO
