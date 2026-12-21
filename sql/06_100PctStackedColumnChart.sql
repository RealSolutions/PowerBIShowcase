/* 06  100% stacked column chart
   Page "06 100% stacked column"  ->  table dbo.v06_PctStackedColumn_MarketShare
   Each year is a 100% column split by brand: how market share moves over time.
   Visual fields: X axis = SalesYear, Legend = Brand, Y axis = [Units Sold]  */
DROP TABLE IF EXISTS dbo.v06_PctStackedColumn_MarketShare;
CREATE TABLE dbo.v06_PctStackedColumn_MarketShare (
    Id        int IDENTITY PRIMARY KEY,
    SalesYear nvarchar(4)  NOT NULL,
    Brand     nvarchar(30) NOT NULL,
    UnitsSold int          NOT NULL
);
INSERT dbo.v06_PctStackedColumn_MarketShare (SalesYear, Brand, UnitsSold)
SELECT CAST(y.Yr AS nvarchar(4)), b.Brand,
       (b.Base + b.Trend * (y.Yr - 2020)) * (90 + ABS(CHECKSUM(NEWID())) % 20) / 100
FROM (VALUES (2020),(2021),(2022),(2023),(2024),(2025),(2026)) y(Yr)
CROSS JOIN (VALUES (N'Apex',40000,-3000),(N'Brightline',25000,2500),(N'Corvo',20000,500),(N'Dynamo',8000,3500),(N'Other',12000,-500)) b(Brand, Base, Trend);
GO
