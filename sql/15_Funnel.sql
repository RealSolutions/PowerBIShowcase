/* 15  Funnel
   Page "15 Funnel"  ->  table dbo.v15_Funnel_SalesPipeline
   One row per sales opportunity with the furthest stage it reached.
   DAX counts opportunities that reached AT LEAST each stage, so the funnel narrows.
   Visual fields: Category = Stage, Values = [Opportunities Reaching Stage]  */
DROP TABLE IF EXISTS dbo.v15_Funnel_SalesPipeline;
DROP TABLE IF EXISTS dbo.v15_Funnel_Stage;
CREATE TABLE dbo.v15_Funnel_Stage (
    StageOrder int          NOT NULL PRIMARY KEY,
    Stage      nvarchar(30) NOT NULL
);
CREATE TABLE dbo.v15_Funnel_SalesPipeline (
    OpportunityId      int IDENTITY PRIMARY KEY,
    Owner              nvarchar(30)  NOT NULL,
    FurthestStageOrder int           NOT NULL REFERENCES dbo.v15_Funnel_Stage (StageOrder),
    Value              decimal(12,2) NOT NULL
);
INSERT dbo.v15_Funnel_Stage VALUES (1, N'Lead'), (2, N'Qualified'), (3, N'Proposal'), (4, N'Negotiation'), (5, N'Won');

INSERT dbo.v15_Funnel_SalesPipeline (Owner, FurthestStageOrder, Value)
SELECT o.Owner,
       CASE WHEN x.r < 45 THEN 1 WHEN x.r < 70 THEN 2 WHEN x.r < 85 THEN 3 WHEN x.r < 93 THEN 4 ELSE 5 END,
       1000 + ABS(CHECKSUM(NEWID())) % 49000
FROM (SELECT TOP (500) 1 x FROM sys.all_objects) n
CROSS APPLY (SELECT ABS(CHECKSUM(NEWID())) % 100 AS r, ABS(CHECKSUM(NEWID())) % 4 AS o) x
CROSS APPLY (SELECT CHOOSE(x.o + 1, N'Amira', N'Ben', N'Chloe', N'Dev') AS Owner) o;
GO
