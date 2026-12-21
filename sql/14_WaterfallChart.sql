/* 14  Waterfall chart
   Page "14 Waterfall"  ->  table dbo.v14_Waterfall_ProfitBridge
   Profit and loss bridge: revenue in, costs out, Power BI adds the final Total bar.
   Positive amounts rise, negative amounts fall. StepOrder keeps the steps in P&L order
   (set as the "Sort by column" for Step in the model).
   Visual fields: Category = Step, Y axis = [Amount]  */
DROP TABLE IF EXISTS dbo.v14_Waterfall_ProfitBridge;
CREATE TABLE dbo.v14_Waterfall_ProfitBridge (
    StepOrder int           NOT NULL PRIMARY KEY,
    Step      nvarchar(40)  NOT NULL,
    Amount    decimal(12,2) NOT NULL
);
INSERT dbo.v14_Waterfall_ProfitBridge (StepOrder, Step, Amount)
SELECT StepOrder, Step, Sign * (Base + ABS(CHECKSUM(NEWID())) % (Base / 5))
FROM (VALUES (1, N'Product revenue',      1, 900000),
             (2, N'Service revenue',      1, 250000),
             (3, N'Cost of goods',       -1, 420000),
             (4, N'Salaries',            -1, 260000),
             (5, N'Rent and utilities',  -1,  80000),
             (6, N'Marketing',           -1,  70000),
             (7, N'Other income',         1,  30000),
             (8, N'Tax',                 -1,  90000)) s(StepOrder, Step, Sign, Base);
GO
