/* 35  Image
   Page "35 Image"  ->  table dbo.v35_Image_ProductRatings
   The Image visual shows a static picture (a logo or diagram) stored in the report
   (StaticResources\RegisteredResources\ShowcaseLogo.png).
   This table adds the data-driven alternative: a DAX measure builds an SVG star rating
   (data:image/svg+xml...) with Data category = Image URL, so a table shows a picture per row.
   Visual fields: Image visual = registered image; table = Product, [Rating Stars], [Average Rating]  */
DROP TABLE IF EXISTS dbo.v35_Image_ProductRatings;
CREATE TABLE dbo.v35_Image_ProductRatings (
    ReviewId int IDENTITY PRIMARY KEY,
    Product  nvarchar(40) NOT NULL,
    Rating   int          NOT NULL   -- 1..5 stars
);
INSERT dbo.v35_Image_ProductRatings (Product, Rating)
SELECT p.Product, CASE WHEN v.r > 5 THEN 5 WHEN v.r < 1 THEN 1 ELSE v.r END
FROM (VALUES (N'Trail bike',4),(N'City bike',3),(N'Kids bike',5),(N'Folding bike',2),(N'E-bike',4),(N'Tandem',3)) p(Product, Typical)
CROSS JOIN (SELECT TOP (30) 1 x FROM sys.all_objects) n
CROSS APPLY (SELECT p.Typical + ABS(CHECKSUM(NEWID())) % 3 - 1 AS r) v;
GO
