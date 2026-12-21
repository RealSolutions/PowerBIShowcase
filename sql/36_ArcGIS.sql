/* 36  ArcGIS for Power BI
   Page "36 ArcGIS"  ->  table dbo.v36_ArcGIS_Incidents
   Field-service incidents across England with coordinates and severity: good data for
   ArcGIS heat maps, clustering, drive-time areas and demographic reference layers.
   ArcGIS needs a sign-in (ArcGIS account, or the free standard maps) and must be allowed by your
   Power BI admin, so the page holds the data and the steps; add the visual by hand (see README).
   Visual fields: Location = Town, Latitude = Latitude, Longitude = Longitude, Size = [Incidents], Color = Severity  */
DROP TABLE IF EXISTS dbo.v36_ArcGIS_Incidents;
CREATE TABLE dbo.v36_ArcGIS_Incidents (
    IncidentId int IDENTITY PRIMARY KEY,
    Town       nvarchar(30) NOT NULL,
    Latitude   decimal(9,6) NOT NULL,
    Longitude  decimal(9,6) NOT NULL,
    Severity   nvarchar(10) NOT NULL,
    ReportedOn date         NOT NULL
);
INSERT dbo.v36_ArcGIS_Incidents (Town, Latitude, Longitude, Severity, ReportedOn)
SELECT t.Town,
       t.Lat + (ABS(CHECKSUM(NEWID())) % 200 - 100) / 2000.0,     -- scatter within ~5 km
       t.Lon + (ABS(CHECKSUM(NEWID())) % 200 - 100) / 1500.0,
       CHOOSE(1 + x.s, N'Low', N'Medium', N'High'),
       DATEADD(day, -(ABS(CHECKSUM(NEWID())) % 180), CAST('2026-12-21' AS date))
FROM (VALUES (N'Sheffield',53.381100,-1.470100,40),(N'Derby',52.922500,-1.475900,25),(N'Leicester',52.636900,-1.139800,30),
             (N'Coventry',52.406800,-1.519700,20),(N'Oxford',51.752000,-1.257700,15),(N'Cambridge',52.205300,0.121800,15),
             (N'Hull',53.767600,-0.327400,20),(N'Preston',53.763200,-2.703100,10),(N'Stoke-on-Trent',53.002700,-2.179400,18)) t(Town, Lat, Lon, Cnt)
CROSS APPLY (SELECT TOP (t.Cnt) 1 x FROM sys.all_objects) n
CROSS APPLY (SELECT ABS(CHECKSUM(NEWID())) % 3 AS s) x;
GO
