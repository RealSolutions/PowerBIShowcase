/* 20  Shape map
   Page "20 Shape map"  ->  table dbo.v20_ShapeMap_SalesByState
   Sales per US state, shaded by value. Shape map colours regions of a built-in or custom
   TopoJSON map; the default map is "USA: States", so the location field holds full state names.
   Visual fields: Location = StateName, Color saturation = [Sales]
   NOTE: Shape map is a preview visual. Enable it in Power BI Desktop:
         File > Options and settings > Options > Preview features > Shape map visual  */
DROP TABLE IF EXISTS dbo.v20_ShapeMap_SalesByState;
CREATE TABLE dbo.v20_ShapeMap_SalesByState (
    StateCode nvarchar(2)   NOT NULL PRIMARY KEY,
    StateName nvarchar(30)  NOT NULL,
    Sales     decimal(12,2) NOT NULL
);
INSERT dbo.v20_ShapeMap_SalesByState (StateCode, StateName, Sales)
SELECT StateCode, StateName, Pop * (8 + ABS(CHECKSUM(NEWID())) % 8) * 1000
FROM (VALUES ('AL',N'Alabama',5),('AK',N'Alaska',1),('AZ',N'Arizona',7),('AR',N'Arkansas',3),('CA',N'California',39),
             ('CO',N'Colorado',6),('CT',N'Connecticut',4),('DE',N'Delaware',1),('FL',N'Florida',22),('GA',N'Georgia',11),
             ('HI',N'Hawaii',1),('ID',N'Idaho',2),('IL',N'Illinois',13),('IN',N'Indiana',7),('IA',N'Iowa',3),
             ('KS',N'Kansas',3),('KY',N'Kentucky',5),('LA',N'Louisiana',5),('ME',N'Maine',1),('MD',N'Maryland',6),
             ('MA',N'Massachusetts',7),('MI',N'Michigan',10),('MN',N'Minnesota',6),('MS',N'Mississippi',3),('MO',N'Missouri',6),
             ('MT',N'Montana',1),('NE',N'Nebraska',2),('NV',N'Nevada',3),('NH',N'New Hampshire',1),('NJ',N'New Jersey',9),
             ('NM',N'New Mexico',2),('NY',N'New York',20),('NC',N'North Carolina',11),('ND',N'North Dakota',1),('OH',N'Ohio',12),
             ('OK',N'Oklahoma',4),('OR',N'Oregon',4),('PA',N'Pennsylvania',13),('RI',N'Rhode Island',1),('SC',N'South Carolina',5),
             ('SD',N'South Dakota',1),('TN',N'Tennessee',7),('TX',N'Texas',30),('UT',N'Utah',3),('VT',N'Vermont',1),
             ('VA',N'Virginia',9),('WA',N'Washington',8),('WV',N'West Virginia',2),('WI',N'Wisconsin',6),('WY',N'Wyoming',1)) s(StateCode, StateName, Pop);
GO
