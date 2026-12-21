/* 08  Area chart
   Page "08 Area"  ->  table dbo.v08_Area_SolarOutput
   Monthly output of one solar farm over three years (seasonal), shaded to emphasise volume.
   DAX adds a cumulative (running total) measure shown as a second area.
   Visual fields: X axis = OutputMonth, Y axis = [Output MWh]  */
DROP TABLE IF EXISTS dbo.v08_Area_SolarOutput;
CREATE TABLE dbo.v08_Area_SolarOutput (
    OutputMonth date          NOT NULL PRIMARY KEY,
    OutputMWh   decimal(10,1) NOT NULL
);
INSERT dbo.v08_Area_SolarOutput (OutputMonth, OutputMWh)
SELECT DATEADD(month, n.n - 1, CAST('2024-01-01' AS date)),
       -- peaks in June/July, low in December
       400 + 900 * SIN(PI() * (((n.n - 1) % 12) + 0.5) / 12.0) + ABS(CHECKSUM(NEWID())) % 120
FROM (SELECT TOP (36) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) n;
GO
