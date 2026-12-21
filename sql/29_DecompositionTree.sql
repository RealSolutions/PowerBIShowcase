/* 29  Decomposition tree
   Page "29 Decomposition tree"  ->  table dbo.v29_DecompTree_Sales
   Sales lines with several dimensions. The decomposition tree lets the viewer split [Total Sales]
   by any dimension in any order (or let AI pick the highest/lowest split).
   Visual fields: Analyze = [Total Sales], Explain by = Region, Channel, ProductCategory, CustomerSegment  */
DROP TABLE IF EXISTS dbo.v29_DecompTree_Sales;
CREATE TABLE dbo.v29_DecompTree_Sales (
    Id              int IDENTITY PRIMARY KEY,
    Region          nvarchar(20)  NOT NULL,
    Channel         nvarchar(20)  NOT NULL,
    ProductCategory nvarchar(20)  NOT NULL,
    CustomerSegment nvarchar(20)  NOT NULL,
    Sales           decimal(10,2) NOT NULL
);
INSERT dbo.v29_DecompTree_Sales (Region, Channel, ProductCategory, CustomerSegment, Sales)
SELECT CHOOSE(1 + x.a, N'North', N'South', N'East', N'West'),
       CHOOSE(1 + x.b, N'Online', N'Store', N'Phone'),
       CHOOSE(1 + x.c, N'Furniture', N'Office supplies', N'Technology'),
       CHOOSE(1 + x.d, N'Consumer', N'Corporate', N'Small business'),
       (50 + ABS(CHECKSUM(NEWID())) % 950) * CASE WHEN x.c = 2 THEN 2 ELSE 1 END * CASE WHEN x.a = 1 AND x.b = 0 THEN 1.6 ELSE 1 END
FROM (SELECT TOP (4000) 1 x FROM sys.all_objects a CROSS JOIN sys.all_objects b) n
CROSS APPLY (SELECT ABS(CHECKSUM(NEWID())) % 4 a, ABS(CHECKSUM(NEWID())) % 3 b, ABS(CHECKSUM(NEWID())) % 3 c, ABS(CHECKSUM(NEWID())) % 3 d) x;
GO
