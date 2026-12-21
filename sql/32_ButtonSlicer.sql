/* 32  Button slicer
   Page "32 Button slicer"  ->  table dbo.v32_ButtonSlicer_SeasonalSales
   Sales by season and product. A button slicer shows each Season as a tile/button
   (good for touch screens and a small number of choices) and filters the chart.
   Visual fields: Button slicer Field = Season; chart Y = Product, X = [Sales]  */
DROP TABLE IF EXISTS dbo.v32_ButtonSlicer_SeasonalSales;
CREATE TABLE dbo.v32_ButtonSlicer_SeasonalSales (
    Id          int IDENTITY PRIMARY KEY,
    Season      nvarchar(10)  NOT NULL,
    SeasonOrder int           NOT NULL,
    Product     nvarchar(30)  NOT NULL,
    Sales       decimal(10,2) NOT NULL
);
INSERT dbo.v32_ButtonSlicer_SeasonalSales (Season, SeasonOrder, Product, Sales)
SELECT s.Season, s.SeasonOrder, p.Product,
       (5000 + ABS(CHECKSUM(NEWID())) % 15000) * CASE WHEN p.Peak = s.SeasonOrder THEN 3 ELSE 1 END
FROM (VALUES (N'Spring',1),(N'Summer',2),(N'Autumn',3),(N'Winter',4)) s(Season, SeasonOrder)
CROSS JOIN (VALUES (N'Garden furniture',2),(N'Barbecues',2),(N'Umbrellas',3),(N'Heaters',4),(N'Seeds and bulbs',1),(N'Coats',4)) p(Product, Peak)
CROSS JOIN (SELECT TOP (5) 1 x FROM sys.all_objects) n;
GO
