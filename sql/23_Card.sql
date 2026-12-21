/* 23  Card
   Page "23 Card"  ->  table dbo.v23_Card_Orders
   One row per order. Each card shows a single headline number from a DAX measure.
   Visual fields: each card's Fields = one measure ([Total Revenue], [Order Count],
                  [Average Order Value], [Distinct Customers])  */
DROP TABLE IF EXISTS dbo.v23_Card_Orders;
CREATE TABLE dbo.v23_Card_Orders (
    OrderId    int IDENTITY PRIMARY KEY,
    OrderDate  date          NOT NULL,
    CustomerId int           NOT NULL,
    Amount     decimal(10,2) NOT NULL
);
INSERT dbo.v23_Card_Orders (OrderDate, CustomerId, Amount)
SELECT DATEADD(day, -(ABS(CHECKSUM(NEWID())) % 365), CAST('2026-12-21' AS date)),
       1 + ABS(CHECKSUM(NEWID())) % 900,
       15 + ABS(CHECKSUM(NEWID())) % 48500 / 100.0
FROM (SELECT TOP (5000) 1 x FROM sys.all_objects a CROSS JOIN sys.all_objects b) n;
GO
