/* 33  List slicer
   Page "33 List slicer"  ->  table dbo.v33_ListSlicer_StoreSales
   Store sales with a Region > City hierarchy. The (new) list slicer shows the hierarchy as an
   expandable, searchable list and filters the chart.
   Visual fields: List slicer Field = Region, City; chart X = SalesMonth, Y = [Sales]  */
DROP TABLE IF EXISTS dbo.v33_ListSlicer_StoreSales;
CREATE TABLE dbo.v33_ListSlicer_StoreSales (
    Id         int IDENTITY PRIMARY KEY,
    Region     nvarchar(20)  NOT NULL,
    City       nvarchar(30)  NOT NULL,
    SalesMonth date          NOT NULL,
    Sales      decimal(10,2) NOT NULL
);
INSERT dbo.v33_ListSlicer_StoreSales (Region, City, SalesMonth, Sales)
SELECT c.Region, c.City, DATEADD(month, m.n - 1, CAST('2026-01-01' AS date)), 20000 + ABS(CHECKSUM(NEWID())) % 40000
FROM (VALUES (N'Scotland',N'Glasgow'),(N'Scotland',N'Edinburgh'),(N'Scotland',N'Aberdeen'),
             (N'North',N'Manchester'),(N'North',N'Leeds'),(N'North',N'Newcastle'),
             (N'Midlands',N'Birmingham'),(N'Midlands',N'Nottingham'),
             (N'South',N'London'),(N'South',N'Brighton'),(N'South',N'Southampton'),
             (N'Wales',N'Cardiff'),(N'Wales',N'Swansea')) c(Region, City)
CROSS JOIN (SELECT TOP (12) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) m;
GO
