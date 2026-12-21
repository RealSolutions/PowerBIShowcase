/* 17  Pie chart
   Page "17 Pie"  ->  table dbo.v17_Pie_ExpenseClaims
   Expense claims by category. A pie shows parts of a whole; keep it to ~5 slices.
   Visual fields: Legend = ExpenseCategory, Values = [Claimed Amount]  */
DROP TABLE IF EXISTS dbo.v17_Pie_ExpenseClaims;
CREATE TABLE dbo.v17_Pie_ExpenseClaims (
    ClaimId         int IDENTITY PRIMARY KEY,
    ClaimDate       date          NOT NULL,
    ExpenseCategory nvarchar(30)  NOT NULL,
    Amount          decimal(10,2) NOT NULL
);
INSERT dbo.v17_Pie_ExpenseClaims (ClaimDate, ExpenseCategory, Amount)
SELECT DATEADD(day, -(ABS(CHECKSUM(NEWID())) % 365), CAST('2026-12-31' AS date)), c.Cat,
       c.Typical * (50 + ABS(CHECKSUM(NEWID())) % 100) / 100.0
FROM (VALUES (N'Travel',300,120),(N'Hotels',150,180),(N'Meals',400,35),(N'Training',40,600),(N'Equipment',60,250)) c(Cat, Claims, Typical)
CROSS APPLY (SELECT TOP (c.Claims) 1 x FROM sys.all_objects) n;
GO
