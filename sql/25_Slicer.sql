/* 25  Slicer (classic)
   Page "25 Slicer"  ->  table dbo.v25_Slicer_Sales
   Transaction-level sales. Three classic slicers filter the chart on the page:
   a vertical list (Region), a dropdown (Product) and a date range ("Between") slider (SaleDate).
   Visual fields: Slicer Field = Region / Product / SaleDate; chart = Product by [Sales]  */
DROP TABLE IF EXISTS dbo.v25_Slicer_Sales;
CREATE TABLE dbo.v25_Slicer_Sales (
    SaleId   int IDENTITY PRIMARY KEY,
    SaleDate date          NOT NULL,
    Region   nvarchar(20)  NOT NULL,
    Product  nvarchar(30)  NOT NULL,
    Quantity int           NOT NULL,
    Sales    decimal(10,2) NOT NULL
);
INSERT dbo.v25_Slicer_Sales (SaleDate, Region, Product, Quantity, Sales)
SELECT DATEADD(day, -(ABS(CHECKSUM(NEWID())) % 730), CAST('2026-12-21' AS date)),
       CHOOSE(x.r + 1, N'North', N'South', N'East', N'West'),
       p.Product, x.q, x.q * p.Price
FROM (SELECT TOP (3000) 1 x FROM sys.all_objects a CROSS JOIN sys.all_objects b) n
CROSS APPLY (SELECT ABS(CHECKSUM(NEWID())) % 4 AS r, ABS(CHECKSUM(NEWID())) % 6 AS p, 1 + ABS(CHECKSUM(NEWID())) % 10 AS q) x
CROSS APPLY (SELECT CHOOSE(x.p + 1, N'Kettle', N'Toaster', N'Blender', N'Coffee maker', N'Microwave', N'Air fryer') AS Product,
                    CHOOSE(x.p + 1, 29.99, 34.99, 59.99, 89.99, 119.00, 99.00) AS Price) p;
GO
