/* 22  Gauge
   Page "22 Gauge"  ->  table dbo.v22_Gauge_MonthlySales
   Daily sales for December 2026 and a monthly target. The gauge shows progress towards the target.
   DAX supplies the minimum (0), maximum (target x 1.25) and target values.
   Visual fields: Value = [Sales To Date], Minimum = [Gauge Min], Maximum = [Gauge Max], Target = [Sales Target]  */
DROP TABLE IF EXISTS dbo.v22_Gauge_MonthlySales;
DROP TABLE IF EXISTS dbo.v22_Gauge_Target;
CREATE TABLE dbo.v22_Gauge_MonthlySales (
    SaleDate date          NOT NULL PRIMARY KEY,
    Sales    decimal(12,2) NOT NULL
);
CREATE TABLE dbo.v22_Gauge_Target (
    TargetMonth date          NOT NULL PRIMARY KEY,
    SalesTarget decimal(12,2) NOT NULL
);
INSERT dbo.v22_Gauge_MonthlySales (SaleDate, Sales)
SELECT DATEADD(day, n - 1, CAST('2026-12-01' AS date)), 9000 + ABS(CHECKSUM(NEWID())) % 7000
FROM (SELECT TOP (21) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) n;   -- month to date
INSERT dbo.v22_Gauge_Target VALUES ('2026-12-01', 350000);
GO
