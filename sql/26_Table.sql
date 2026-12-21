/* 26  Table
   Page "26 Table"  ->  table dbo.v26_Table_Employees
   A flat list of employees: a table visual shows detail rows with a totals row,
   and supports conditional formatting (data bars on Salary, colour on Rating).
   Visual fields: Columns = EmployeeName, Department, JobTitle, StartDate, Salary, PerformanceRating  */
DROP TABLE IF EXISTS dbo.v26_Table_Employees;
CREATE TABLE dbo.v26_Table_Employees (
    EmployeeId        int IDENTITY(1001,1) PRIMARY KEY,
    EmployeeName      nvarchar(60)  NOT NULL,
    Department        nvarchar(30)  NOT NULL,
    JobTitle          nvarchar(40)  NOT NULL,
    StartDate         date          NOT NULL,
    Salary            decimal(10,2) NOT NULL,
    PerformanceRating int           NOT NULL   -- 1 (low) .. 5 (high)
);
INSERT dbo.v26_Table_Employees (EmployeeName, Department, JobTitle, StartDate, Salary, PerformanceRating)
SELECT CONCAT(f.FirstName, N' ', l.LastName), d.Department, d.JobTitle,
       DATEADD(day, -(ABS(CHECKSUM(NEWID())) % 5000), CAST('2026-12-01' AS date)),
       d.Pay * (85 + ABS(CHECKSUM(NEWID())) % 40) / 100.0,
       1 + ABS(CHECKSUM(NEWID())) % 5
FROM (VALUES (N'Aisha'),(N'Ben'),(N'Chen'),(N'Daniel'),(N'Ella'),(N'Fatima'),(N'George'),(N'Hannah'),(N'Isaac'),(N'Jade')) f(FirstName)
CROSS JOIN (VALUES (N'Patel'),(N'Smith'),(N'Wong'),(N'Okafor'),(N'Jones')) l(LastName)
CROSS APPLY (SELECT TOP (1) * FROM (VALUES (N'Finance',N'Accountant',42000),(N'IT',N'Developer',52000),(N'IT',N'Analyst',45000),
                                           (N'Sales',N'Account manager',38000),(N'HR',N'HR adviser',34000),(N'Operations',N'Supervisor',36000)) d(Department, JobTitle, Pay)
             WHERE f.FirstName <> l.LastName ORDER BY NEWID()) d;
GO
