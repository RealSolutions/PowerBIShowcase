/* 02  Stacked column chart
   Page "02 Stacked column"  ->  table dbo.v02_StackedColumn_Headcount
   One vertical column per department, stacked by job grade.
   Use it for totals over a short list of categories (or time) with a breakdown.
   Visual fields: X axis = Department, Legend = Grade, Y axis = [Headcount]  */
DROP TABLE IF EXISTS dbo.v02_StackedColumn_Headcount;
CREATE TABLE dbo.v02_StackedColumn_Headcount (
    Id         int IDENTITY PRIMARY KEY,
    EmployeeNo int          NOT NULL,
    Department nvarchar(50) NOT NULL,
    Grade      nvarchar(20) NOT NULL,
    GradeOrder int          NOT NULL
);
-- one row per employee, so the measure is a COUNTROWS
INSERT dbo.v02_StackedColumn_Headcount (EmployeeNo, Department, Grade, GradeOrder)
SELECT 1000 + n.n,
       d.Department,
       g.Grade, g.GradeOrder
FROM (SELECT TOP (600) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects a CROSS JOIN sys.all_objects b) n
CROSS APPLY (SELECT ABS(CHECKSUM(NEWID())) % 100 AS r1, ABS(CHECKSUM(NEWID())) % 100 AS r2, n.n AS k) x
CROSS APPLY (SELECT CASE WHEN x.r1 < 30 THEN N'Operations' WHEN x.r1 < 50 THEN N'Sales' WHEN x.r1 < 68 THEN N'IT'
                         WHEN x.r1 < 80 THEN N'Finance' WHEN x.r1 < 92 THEN N'Marketing' ELSE N'HR' END AS Department) d
CROSS APPLY (SELECT CASE WHEN x.r2 < 45 THEN N'Junior' WHEN x.r2 < 75 THEN N'Mid' WHEN x.r2 < 92 THEN N'Senior' ELSE N'Manager' END AS Grade,
                    CASE WHEN x.r2 < 45 THEN 1 WHEN x.r2 < 75 THEN 2 WHEN x.r2 < 92 THEN 3 ELSE 4 END AS GradeOrder) g;
GO
