/* 04  Clustered column chart
   Page "04 Clustered column"  ->  table dbo.v04_ClusteredColumn_QuarterlyRevenue
   Columns side by side: revenue per sales channel for each quarter.
   Use it to compare a handful of series at each point; avoid more than ~4 series.
   Visual fields: X axis = Quarter, Legend = Channel, Y axis = [Revenue]  */
DROP TABLE IF EXISTS dbo.v04_ClusteredColumn_QuarterlyRevenue;
CREATE TABLE dbo.v04_ClusteredColumn_QuarterlyRevenue (
    Id      int IDENTITY PRIMARY KEY,
    Quarter nvarchar(7)   NOT NULL,   -- e.g. 2026 Q1 (sorts correctly as text)
    Channel nvarchar(20)  NOT NULL,
    Revenue decimal(12,2) NOT NULL
);
INSERT dbo.v04_ClusteredColumn_QuarterlyRevenue (Quarter, Channel, Revenue)
SELECT CONCAT(y.Yr, N' Q', q.Q), c.Channel,
       (c.Base + q.Q * 4000 + (y.Yr - 2025) * 15000) * (0.85 + ABS(CHECKSUM(NEWID())) % 30 / 100.0)
FROM (VALUES (2025),(2026)) y(Yr)
CROSS JOIN (VALUES (1),(2),(3),(4)) q(Q)
CROSS JOIN (VALUES (N'Online',90000),(N'Retail',70000),(N'Wholesale',45000)) c(Channel, Base);
GO
