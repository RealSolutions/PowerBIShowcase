/* 37  Power Apps for Power BI
   Page "37 Power Apps"  ->  table dbo.v37_PowerApps_CustomerFeedback
   Customer feedback rows. The Power Apps visual embeds a canvas app in the report; the fields you
   put on it (CustomerName, FeedbackId, Comment...) are passed to the app as PowerBIIntegration.Data,
   so a user can select a row in the report and, say, write a follow-up note back to the database.
   Needs a Power Apps licence and sign-in; add the visual by hand (see README).
   Visual fields: Power Apps data = FeedbackId, CustomerName, Rating, Comment, FollowUpStatus  */
DROP TABLE IF EXISTS dbo.v37_PowerApps_CustomerFeedback;
CREATE TABLE dbo.v37_PowerApps_CustomerFeedback (
    FeedbackId     int IDENTITY PRIMARY KEY,
    ReceivedOn     date          NOT NULL,
    CustomerName   nvarchar(60)  NOT NULL,
    Rating         int           NOT NULL,   -- 1..5
    Comment        nvarchar(200) NOT NULL,
    FollowUpStatus nvarchar(20)  NOT NULL,
    FollowUpNote   nvarchar(400) NULL        -- the app can write here
);
INSERT dbo.v37_PowerApps_CustomerFeedback (ReceivedOn, CustomerName, Rating, Comment, FollowUpStatus)
SELECT DATEADD(day, -(ABS(CHECKSUM(NEWID())) % 60), CAST('2026-12-21' AS date)),
       CHOOSE(1 + x.c, N'Acorn Interiors Ltd', N'Bluebell Catering', N'Castle Builders', N'Dovetail Joinery', N'Elm Street Dental', N'Harbour Hotels'),
       1 + x.r,
       CHOOSE(1 + x.r, N'Delivery was very late and nobody called.', N'Item arrived damaged.', N'OK, but the invoice was wrong.',
                       N'Good service, quick reply.', N'Excellent - will order again!'),
       CASE WHEN x.r <= 1 THEN N'Open' WHEN x.r = 2 THEN N'In progress' ELSE N'Closed' END
FROM (SELECT TOP (60) 1 x FROM sys.all_objects) n
CROSS APPLY (SELECT ABS(CHECKSUM(NEWID())) % 6 AS c, ABS(CHECKSUM(NEWID())) % 5 AS r) x;
GO
