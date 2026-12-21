/* 18  Doughnut chart
   Page "18 Doughnut"  ->  table dbo.v18_Doughnut_BudgetByDepartment
   Annual budget split by department. Like a pie, with a hole that can hold a card showing the total.
   Visual fields: Legend = Department, Values = [Budget]  */
DROP TABLE IF EXISTS dbo.v18_Doughnut_BudgetByDepartment;
CREATE TABLE dbo.v18_Doughnut_BudgetByDepartment (
    Department nvarchar(30)  NOT NULL PRIMARY KEY,
    Budget     decimal(12,2) NOT NULL
);
INSERT dbo.v18_Doughnut_BudgetByDepartment (Department, Budget)
SELECT Department, Base * (90 + ABS(CHECKSUM(NEWID())) % 20) / 100.0
FROM (VALUES (N'Operations',1200000),(N'Sales',800000),(N'IT',650000),(N'Marketing',400000),(N'HR',200000),(N'Finance',250000)) d(Department, Base);
GO
