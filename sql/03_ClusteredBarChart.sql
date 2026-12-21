/* 03  Clustered bar chart
   Page "03 Clustered bar"  ->  table dbo.v03_ClusteredBar_SurveyScores
   Bars side by side: each team's average engagement score for two survey years.
   Use it to compare a few series directly within each category; long labels fit well on a bar chart.
   Visual fields: Y axis = Team, Legend = SurveyYear, X axis = [Average Score]  */
DROP TABLE IF EXISTS dbo.v03_ClusteredBar_SurveyScores;
CREATE TABLE dbo.v03_ClusteredBar_SurveyScores (
    Id         int IDENTITY PRIMARY KEY,
    Team       nvarchar(50) NOT NULL,
    SurveyYear nvarchar(4)  NOT NULL,   -- text, so it acts as a legend not a number
    Respondent int          NOT NULL,
    Score      int          NOT NULL    -- 1..10
);
INSERT dbo.v03_ClusteredBar_SurveyScores (Team, SurveyYear, Respondent, Score)
SELECT t.Team, y.SurveyYear, r.n,
       CASE WHEN v.s < 1 THEN 1 WHEN v.s > 10 THEN 10 ELSE v.s END
FROM (VALUES (N'Customer Service',6),(N'Engineering',7),(N'Finance',6),(N'Logistics',5),(N'Product Design',8),(N'Sales',7)) t(Team, Base)
CROSS JOIN (VALUES (N'2025',0),(N'2026',1)) y(SurveyYear, Lift)
CROSS JOIN (SELECT TOP (40) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) r
CROSS APPLY (SELECT t.Base + y.Lift * (ABS(CHECKSUM(NEWID())) % 3 - 1) + ABS(CHECKSUM(NEWID())) % 5 - 2 AS s) v;
GO
