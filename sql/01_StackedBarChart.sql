/* 01  Stacked bar chart
   Page "01 Stacked bar"  ->  table dbo.v01_StackedBar_SalesByRegion
   One horizontal bar per region, split into product categories.
   Use it to compare totals across categories AND see what each total is made of.
   Visual fields: Y axis = Region, Legend = ProductCategory, X axis = [Total Sales]  */
DROP TABLE IF EXISTS dbo.v01_StackedBar_SalesByRegion;
CREATE TABLE dbo.v01_StackedBar_SalesByRegion (
    Id              int IDENTITY PRIMARY KEY,
    Region          nvarchar(50)  NOT NULL,
    ProductCategory nvarchar(50)  NOT NULL,
    SaleMonth       date          NOT NULL,
    SalesAmount     decimal(12,2) NOT NULL
);
INSERT dbo.v01_StackedBar_SalesByRegion (Region, ProductCategory, SaleMonth, SalesAmount)
SELECT r.Region, p.ProductCategory,
       DATEADD(month, m.n - 1, '2026-01-01'),
       2000 + ABS(CHECKSUM(NEWID())) % 18000 * p.Weight
FROM (VALUES (N'North'),(N'South'),(N'East'),(N'West'),(N'Central')) r(Region)
CROSS JOIN (VALUES (N'Bikes',3),(N'Clothing',1),(N'Accessories',1),(N'Components',2)) p(ProductCategory, Weight)
CROSS JOIN (SELECT TOP (12) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) m;
GO
