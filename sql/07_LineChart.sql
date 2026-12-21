/* 07  Line chart
   Page "07 Line"  ->  table dbo.v07_Line_WebsiteVisits
   Daily website visits for 2026 with a weekly pattern, a trend and noise,
   plus a DAX 7-day moving average as a second line.
   Use a line chart for continuous change over time.
   Visual fields: X axis = VisitDate, Y axis = [Visits], [Visits 7 Day Avg]  */
DROP TABLE IF EXISTS dbo.v07_Line_WebsiteVisits;
CREATE TABLE dbo.v07_Line_WebsiteVisits (
    VisitDate date NOT NULL PRIMARY KEY,
    Visits    int  NOT NULL
);
INSERT dbo.v07_Line_WebsiteVisits (VisitDate, Visits)
SELECT d.VisitDate,
       2000 + n.n * 6                                                    -- upward trend
       + CASE WHEN DATEPART(weekday, d.VisitDate) IN (1, 7) THEN -700 ELSE 0 END   -- weekend dip
       + ABS(CHECKSUM(NEWID())) % 600                                     -- noise
FROM (SELECT TOP (365) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) n
CROSS APPLY (SELECT DATEADD(day, n.n - 1, CAST('2026-01-01' AS date)) AS VisitDate) d;
GO
