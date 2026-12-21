/* 27  Matrix
   Page "27 Matrix"  ->  table dbo.v27_Matrix_Sales
   Sales by region > country (rows, expandable) and year > quarter (columns),
   with subtotals, plus a DAX "% of Grand Total" measure.
   Visual fields: Rows = Region, Country; Columns = SalesYear, Quarter; Values = [Sales], [% of Grand Total]  */
DROP TABLE IF EXISTS dbo.v27_Matrix_Sales;
CREATE TABLE dbo.v27_Matrix_Sales (
    Id        int IDENTITY PRIMARY KEY,
    Region    nvarchar(20)  NOT NULL,
    Country   nvarchar(30)  NOT NULL,
    SalesYear int           NOT NULL,
    Quarter   nvarchar(2)   NOT NULL,
    Sales     decimal(12,2) NOT NULL
);
INSERT dbo.v27_Matrix_Sales (Region, Country, SalesYear, Quarter, Sales)
SELECT c.Region, c.Country, y.Yr, CONCAT(N'Q', q.Q), c.Size * (8000 + ABS(CHECKSUM(NEWID())) % 6000)
FROM (VALUES (N'Europe',N'United Kingdom',5),(N'Europe',N'France',4),(N'Europe',N'Germany',5),(N'Europe',N'Spain',3),
             (N'Americas',N'United States',9),(N'Americas',N'Canada',3),(N'Americas',N'Brazil',2),
             (N'Asia Pacific',N'Japan',4),(N'Asia Pacific',N'Australia',3),(N'Asia Pacific',N'India',2)) c(Region, Country, Size)
CROSS JOIN (VALUES (2025),(2026)) y(Yr)
CROSS JOIN (VALUES (1),(2),(3),(4)) q(Q);
GO
