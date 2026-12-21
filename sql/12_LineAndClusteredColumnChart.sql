/* 12  Line and clustered column chart
   Page "12 Line and clustered column"  ->  table dbo.v12_LineClusteredColumn_RevenueCost
   Revenue and cost as side-by-side columns, with gross margin % (a DAX ratio) as a line
   on a secondary axis. Use it when two measures need different scales.
   Visual fields: X axis = FinancialMonth, Column Y = [Revenue], [Cost], Line Y = [Gross Margin %]  */
DROP TABLE IF EXISTS dbo.v12_LineClusteredColumn_RevenueCost;
CREATE TABLE dbo.v12_LineClusteredColumn_RevenueCost (
    FinancialMonth date          NOT NULL PRIMARY KEY,
    Revenue        decimal(12,2) NOT NULL,
    Cost           decimal(12,2) NOT NULL
);
INSERT dbo.v12_LineClusteredColumn_RevenueCost (FinancialMonth, Revenue, Cost)
SELECT m.FinancialMonth, v.Revenue, v.Revenue * (55 + ABS(CHECKSUM(NEWID())) % 25) / 100.0
FROM (SELECT TOP (18) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) n
CROSS APPLY (SELECT DATEADD(month, n.n - 1, CAST('2025-07-01' AS date)) AS FinancialMonth) m
CROSS APPLY (SELECT CAST(150000 + n.n * 3000 + ABS(CHECKSUM(NEWID())) % 40000 AS decimal(12,2)) AS Revenue) v;
GO
