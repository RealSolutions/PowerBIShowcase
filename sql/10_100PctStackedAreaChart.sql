/* 10  100% stacked area chart
   Page "10 100% stacked area"  ->  table dbo.v10_PctStackedArea_DeviceTraffic
   Share of website sessions by device type, month by month (mobile overtakes desktop).
   Use it for a changing mix over time when the total does not matter.
   Visual fields: X axis = SessionMonth, Legend = DeviceType, Y axis = [Sessions]  */
DROP TABLE IF EXISTS dbo.v10_PctStackedArea_DeviceTraffic;
CREATE TABLE dbo.v10_PctStackedArea_DeviceTraffic (
    Id           int IDENTITY PRIMARY KEY,
    SessionMonth date         NOT NULL,
    DeviceType   nvarchar(20) NOT NULL,
    Sessions     int          NOT NULL
);
INSERT dbo.v10_PctStackedArea_DeviceTraffic (SessionMonth, DeviceType, Sessions)
SELECT DATEADD(month, n.n - 1, CAST('2023-01-01' AS date)), d.DeviceType,
       (d.Base + d.Trend * n.n) * (92 + ABS(CHECKSUM(NEWID())) % 16) / 100
FROM (SELECT TOP (48) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) n
CROSS JOIN (VALUES (N'Desktop',60000,-600),(N'Mobile',30000,900),(N'Tablet',10000,-60),(N'Smart TV',500,90)) d(DeviceType, Base, Trend);
GO
