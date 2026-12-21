/* 05  100% stacked bar chart
   Page "05 100% stacked bar"  ->  table dbo.v05_PctStackedBar_SupportTickets
   Every bar is 100%: the mix of ticket priorities for each product.
   Use it when the proportions matter more than the totals.
   Visual fields: Y axis = Product, Legend = Priority, X axis = [Tickets]  */
DROP TABLE IF EXISTS dbo.v05_PctStackedBar_SupportTickets;
CREATE TABLE dbo.v05_PctStackedBar_SupportTickets (
    TicketId      int IDENTITY PRIMARY KEY,
    Product       nvarchar(50) NOT NULL,
    Priority      nvarchar(10) NOT NULL,
    PriorityOrder int          NOT NULL,
    OpenedOn      date         NOT NULL
);
INSERT dbo.v05_PctStackedBar_SupportTickets (Product, Priority, PriorityOrder, OpenedOn)
SELECT p.Product,
       CASE WHEN x.r < p.Crit THEN N'Critical' WHEN x.r < p.Crit + 25 THEN N'High' WHEN x.r < 75 THEN N'Medium' ELSE N'Low' END,
       CASE WHEN x.r < p.Crit THEN 1 WHEN x.r < p.Crit + 25 THEN 2 WHEN x.r < 75 THEN 3 ELSE 4 END,
       DATEADD(day, -(ABS(CHECKSUM(NEWID())) % 365), '2026-12-31')
FROM (VALUES (N'Billing portal',5),(N'Mobile app',15),(N'Website',8),(N'Warehouse system',25),(N'Payroll',3)) p(Product, Crit)
CROSS JOIN (SELECT TOP (150) 1 x FROM sys.all_objects) n
CROSS APPLY (SELECT ABS(CHECKSUM(NEWID())) % 100 AS r) x;
GO
