/* 13  Ribbon chart
   Page "13 Ribbon"  ->  table dbo.v13_Ribbon_ProductLineSales
   Quarterly sales by product line. The ribbon chart re-orders the stack each quarter so the
   biggest is on top, and the ribbons show when one line overtakes another (rank changes).
   Visual fields: X axis = Quarter, Legend = ProductLine, Y axis = [Sales]  */
DROP TABLE IF EXISTS dbo.v13_Ribbon_ProductLineSales;
CREATE TABLE dbo.v13_Ribbon_ProductLineSales (
    Id          int IDENTITY PRIMARY KEY,
    Quarter     nvarchar(7)   NOT NULL,
    ProductLine nvarchar(30)  NOT NULL,
    Sales       decimal(12,2) NOT NULL
);
INSERT dbo.v13_Ribbon_ProductLineSales (Quarter, ProductLine, Sales)
SELECT CONCAT(2025 + (q.n - 1) / 4, N' Q', (q.n - 1) % 4 + 1), p.ProductLine,
       (p.Base + p.Trend * q.n) * (85 + ABS(CHECKSUM(NEWID())) % 30) / 100.0
FROM (SELECT TOP (8) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) q
CROSS JOIN (VALUES (N'Laptops',90000,-4000),(N'Tablets',50000,1000),(N'Phones',60000,6000),(N'Wearables',20000,7000),(N'Audio',40000,0)) p(ProductLine, Base, Trend);
GO
