/* 24  KPI
   Page "24 KPI"  ->  table dbo.v24_KPI_MonthlyRevenue
   Monthly revenue and goal. The KPI visual shows the latest month's value, colours it
   against the goal, and draws the trend behind it.
   Visual fields: Value = [Revenue], Trend axis = RevenueMonth, Target = [Revenue Goal]  */
DROP TABLE IF EXISTS dbo.v24_KPI_MonthlyRevenue;
CREATE TABLE dbo.v24_KPI_MonthlyRevenue (
    RevenueMonth date          NOT NULL PRIMARY KEY,
    Revenue      decimal(12,2) NOT NULL,
    RevenueGoal  decimal(12,2) NOT NULL
);
INSERT dbo.v24_KPI_MonthlyRevenue (RevenueMonth, Revenue, RevenueGoal)
SELECT DATEADD(month, n - 1, CAST('2025-01-01' AS date)),
       200000 + n * 6000 + ABS(CHECKSUM(NEWID())) % 50000,
       230000 + n * 5000
FROM (SELECT TOP (24) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) n;
GO
