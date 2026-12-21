/* 19  Treemap
   Page "19 Treemap"  ->  table dbo.v19_Treemap_ProductSales
   Sales by category and sub-category as nested rectangles sized by value.
   Use it for many parts of a whole, or a two-level hierarchy, where a pie would have too many slices.
   Visual fields: Category = Category, Details = SubCategory, Values = [Sales]  */
DROP TABLE IF EXISTS dbo.v19_Treemap_ProductSales;
CREATE TABLE dbo.v19_Treemap_ProductSales (
    Id          int IDENTITY PRIMARY KEY,
    Category    nvarchar(30)  NOT NULL,
    SubCategory nvarchar(30)  NOT NULL,
    Sales       decimal(12,2) NOT NULL
);
INSERT dbo.v19_Treemap_ProductSales (Category, SubCategory, Sales)
SELECT Category, SubCategory, (20000 + ABS(CHECKSUM(NEWID())) % 180000) * Weight
FROM (VALUES (N'Bikes',N'Mountain',3),(N'Bikes',N'Road',3),(N'Bikes',N'Touring',2),(N'Bikes',N'Electric',4),
             (N'Clothing',N'Jerseys',1),(N'Clothing',N'Shorts',1),(N'Clothing',N'Gloves',1),(N'Clothing',N'Jackets',1),
             (N'Accessories',N'Helmets',1),(N'Accessories',N'Lights',1),(N'Accessories',N'Locks',1),(N'Accessories',N'Bottles',1),
             (N'Components',N'Wheels',2),(N'Components',N'Brakes',1),(N'Components',N'Chains',1),(N'Components',N'Saddles',1)) s(Category, SubCategory, Weight);
GO
