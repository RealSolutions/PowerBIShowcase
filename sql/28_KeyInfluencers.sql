/* 28  Key influencers
   Page "28 Key influencers"  ->  table dbo.v28_KeyInfluencers_CustomerChurn
   One row per customer with a Churned Yes/No outcome. The random data is deliberately biased
   (month-to-month contracts, many support calls and paper bills churn more) so the visual finds influencers.
   Visual fields: Analyze = Churned, Explain by = ContractType, PaymentMethod, SupportCallsBand, TenureBand, MonthlyCharge  */
DROP TABLE IF EXISTS dbo.v28_KeyInfluencers_CustomerChurn;
CREATE TABLE dbo.v28_KeyInfluencers_CustomerChurn (
    CustomerId       int IDENTITY PRIMARY KEY,
    ContractType     nvarchar(20)  NOT NULL,
    PaymentMethod    nvarchar(20)  NOT NULL,
    TenureMonths     int           NOT NULL,
    TenureBand       nvarchar(12)  NOT NULL,
    SupportCalls     int           NOT NULL,
    SupportCallsBand nvarchar(10)  NOT NULL,
    MonthlyCharge    decimal(8,2)  NOT NULL,
    Churned          nvarchar(3)   NOT NULL   -- Yes / No
);
WITH c AS (
    -- random numbers are drawn once in the APPLY, then mapped to labels
    -- (CHOOSE(..NEWID()..) directly would re-roll NEWID for every branch and can return NULL)
    SELECT CHOOSE(1 + x.ct, N'Month-to-month', N'One year', N'Two year') AS ContractType,
           CHOOSE(1 + x.pm, N'Direct debit', N'Card', N'Paper bill') AS PaymentMethod,
           x.TenureMonths, x.SupportCalls, x.MonthlyCharge, x.Roll
    FROM (SELECT TOP (2000) 1 x FROM sys.all_objects a CROSS JOIN sys.all_objects b) n
    CROSS APPLY (SELECT ABS(CHECKSUM(NEWID())) % 3 AS ct, ABS(CHECKSUM(NEWID())) % 3 AS pm,
                        1 + ABS(CHECKSUM(NEWID())) % 72 AS TenureMonths, ABS(CHECKSUM(NEWID())) % 7 AS SupportCalls,
                        20 + ABS(CHECKSUM(NEWID())) % 9000 / 100.0 AS MonthlyCharge, ABS(CHECKSUM(NEWID())) % 100 AS Roll) x
)
INSERT dbo.v28_KeyInfluencers_CustomerChurn (ContractType, PaymentMethod, TenureMonths, TenureBand, SupportCalls, SupportCallsBand, MonthlyCharge, Churned)
SELECT ContractType, PaymentMethod, TenureMonths,
       CASE WHEN TenureMonths < 12 THEN N'0-11 months' WHEN TenureMonths < 36 THEN N'12-35 months' ELSE N'36+ months' END,
       SupportCalls,
       CASE WHEN SupportCalls <= 1 THEN N'0-1' WHEN SupportCalls <= 3 THEN N'2-3' ELSE N'4+' END,
       MonthlyCharge,
       CASE WHEN Roll < 5
                   + CASE ContractType WHEN N'Month-to-month' THEN 30 WHEN N'One year' THEN 8 ELSE 0 END
                   + CASE WHEN SupportCalls >= 4 THEN 20 ELSE 0 END
                   + CASE WHEN PaymentMethod = N'Paper bill' THEN 10 ELSE 0 END
                   + CASE WHEN TenureMonths < 12 THEN 10 ELSE 0 END
                   + CASE WHEN MonthlyCharge > 90 THEN 8 ELSE 0 END
            THEN N'Yes' ELSE N'No' END
FROM c;
GO
