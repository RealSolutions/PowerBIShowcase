/* 11  Line and stacked column chart
   Page "11 Line and stacked column"
   Tables: dbo.v11_LineStackedColumn_Sales   (actual sales by month and channel -> stacked columns)
           dbo.v11_LineStackedColumn_Target  (one target per month               -> line)
   Two tables joined to a small month table in the model show how a combo chart
   mixes measures from different facts on one shared axis.
   Visual fields: X axis = v11 Month[SalesMonth], Column legend = Channel,
                  Column Y = [Actual Sales], Line Y = [Sales Target]  */
DROP TABLE IF EXISTS dbo.v11_LineStackedColumn_Sales;
DROP TABLE IF EXISTS dbo.v11_LineStackedColumn_Target;
DROP TABLE IF EXISTS dbo.v11_LineStackedColumn_Month;

CREATE TABLE dbo.v11_LineStackedColumn_Month (
    SalesMonth date NOT NULL PRIMARY KEY
);
CREATE TABLE dbo.v11_LineStackedColumn_Sales (
    Id         int IDENTITY PRIMARY KEY,
    SalesMonth date          NOT NULL REFERENCES dbo.v11_LineStackedColumn_Month (SalesMonth),
    Channel    nvarchar(20)  NOT NULL,
    Sales      decimal(12,2) NOT NULL
);
CREATE TABLE dbo.v11_LineStackedColumn_Target (
    SalesMonth  date          NOT NULL PRIMARY KEY REFERENCES dbo.v11_LineStackedColumn_Month (SalesMonth),
    SalesTarget decimal(12,2) NOT NULL
);

INSERT dbo.v11_LineStackedColumn_Month (SalesMonth)
SELECT DATEADD(month, n - 1, CAST('2026-01-01' AS date))
FROM (SELECT TOP (12) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) n;

INSERT dbo.v11_LineStackedColumn_Sales (SalesMonth, Channel, Sales)
SELECT m.SalesMonth, c.Channel, c.Base * (80 + ABS(CHECKSUM(NEWID())) % 45) / 100.0
FROM dbo.v11_LineStackedColumn_Month m
CROSS JOIN (VALUES (N'Online',60000),(N'Retail',45000),(N'Partners',20000)) c(Channel, Base);

INSERT dbo.v11_LineStackedColumn_Target (SalesMonth, SalesTarget)
SELECT SalesMonth, 115000 + 2000 * MONTH(SalesMonth)
FROM dbo.v11_LineStackedColumn_Month;
GO
