/* 16  Scatter chart
   Page "16 Scatter"  ->  table dbo.v16_Scatter_StorePerformance
   One dot per store: floor space (X) against annual sales (Y), bubble size = staff, colour = region.
   Use it to look for correlation and outliers between two measures.
   Visual fields: Values = StoreName, X = [Floor Space sqm], Y = [Annual Sales], Size = [Staff], Legend = Region  */
DROP TABLE IF EXISTS dbo.v16_Scatter_StorePerformance;
CREATE TABLE dbo.v16_Scatter_StorePerformance (
    StoreId      int IDENTITY PRIMARY KEY,
    StoreName    nvarchar(40)  NOT NULL,
    Region       nvarchar(20)  NOT NULL,
    FloorSpaceSqm int          NOT NULL,
    AnnualSales  decimal(12,2) NOT NULL,
    Staff        int           NOT NULL
);
INSERT dbo.v16_Scatter_StorePerformance (StoreName, Region, FloorSpaceSqm, AnnualSales, Staff)
SELECT CONCAT(N'Store ', FORMAT(n.n, '00')), CHOOSE(n.n % 4 + 1, N'North', N'South', N'East', N'West'),
       f.Floor,
       f.Floor * (900 + ABS(CHECKSUM(NEWID())) % 700) + CASE WHEN n.n % 4 = 1 THEN 250000 ELSE 0 END,  -- South earns a premium
       f.Floor / 60 + ABS(CHECKSUM(NEWID())) % 8
FROM (SELECT TOP (60) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) n
CROSS APPLY (SELECT 300 + ABS(CHECKSUM(NEWID())) % 2200 AS Floor) f;
GO
