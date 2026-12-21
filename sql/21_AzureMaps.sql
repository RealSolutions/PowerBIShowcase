/* 21  Azure Maps
   Page "21 Azure Maps"  ->  table dbo.v21_AzureMap_StoreLocations
   UK stores plotted by latitude/longitude, bubble size = annual sales, colour = store format.
   Visual fields: Location = City, Latitude = Latitude, Longitude = Longitude,
                  Size = [Store Sales], Legend = StoreFormat
   NOTE: Azure Maps needs internet access and must be allowed by your Power BI admin
         (tenant setting "Use Azure Maps visual"). In Desktop it may ask you to accept its terms.  */
DROP TABLE IF EXISTS dbo.v21_AzureMap_StoreLocations;
CREATE TABLE dbo.v21_AzureMap_StoreLocations (
    StoreId     int IDENTITY PRIMARY KEY,
    City        nvarchar(40)  NOT NULL,
    StoreFormat nvarchar(20)  NOT NULL,
    Latitude    decimal(9,6)  NOT NULL,
    Longitude   decimal(9,6)  NOT NULL,
    AnnualSales decimal(12,2) NOT NULL
);
INSERT dbo.v21_AzureMap_StoreLocations (City, StoreFormat, Latitude, Longitude, AnnualSales)
SELECT City, Fmt, Lat, Lon, (200000 + ABS(CHECKSUM(NEWID())) % 1800000) * CASE Fmt WHEN N'Superstore' THEN 2 ELSE 1 END
FROM (VALUES (N'London',N'Superstore',51.507400,-0.127800),(N'Birmingham',N'Superstore',52.486200,-1.890400),
             (N'Manchester',N'Superstore',53.480800,-2.242600),(N'Leeds',N'High street',53.800800,-1.549100),
             (N'Glasgow',N'Superstore',55.864200,-4.251800),(N'Edinburgh',N'High street',55.953300,-3.188300),
             (N'Bristol',N'High street',51.454500,-2.587900),(N'Cardiff',N'High street',51.481600,-3.179100),
             (N'Belfast',N'High street',54.597300,-5.930100),(N'Newcastle upon Tyne',N'High street',54.978300,-1.617800),
             (N'Norwich',N'Express',52.630900,1.297400),(N'Exeter',N'Express',50.718400,-3.533900),
             (N'Inverness',N'Express',57.477800,-4.224700),(N'Southampton',N'High street',50.909700,-1.404400),
             (N'Nottingham',N'High street',52.954800,-1.158100),(N'Aberdeen',N'Express',57.149700,-2.094300),
             (N'York',N'Express',53.959900,-1.087300),(N'Brighton',N'Express',50.822500,-0.137200)) s(City, Fmt, Lat, Lon);
GO
