/* 34  Input slicer
   Page "34 Input slicer"  ->  table dbo.v34_InputSlicer_Customers
   A customer list. The input slicer is a free-text box: type part of a name and the table
   is filtered to matching customers ("contains" search).
   Visual fields: Input slicer Field = CustomerName; table = customer columns  */
DROP TABLE IF EXISTS dbo.v34_InputSlicer_Customers;
CREATE TABLE dbo.v34_InputSlicer_Customers (
    CustomerId    int IDENTITY(5001,1) PRIMARY KEY,
    CustomerName  nvarchar(60)  NOT NULL,
    City          nvarchar(30)  NOT NULL,
    Email         nvarchar(80)  NOT NULL,
    LifetimeSpend decimal(10,2) NOT NULL
);
INSERT dbo.v34_InputSlicer_Customers (CustomerName, City, Email, LifetimeSpend)
SELECT CONCAT(f.FirstName, N' ', l.LastName),
       CHOOSE(1 + x.c, N'London', N'Leeds', N'Bristol', N'Glasgow', N'Cardiff', N'Belfast'),
       LOWER(CONCAT(f.FirstName, N'.', l.LastName, N'@example.com')),
       50 + ABS(CHECKSUM(NEWID())) % 500000 / 100.0
FROM (VALUES (N'Olivia'),(N'Noah'),(N'Amelia'),(N'Oliver'),(N'Isla'),(N'Arthur'),(N'Ava'),(N'Muhammad'),(N'Mia'),(N'Leo'),(N'Freya'),(N'Harry')) f(FirstName)
CROSS APPLY (SELECT ABS(CHECKSUM(NEWID())) % 6 AS c) x
CROSS JOIN (VALUES (N'Taylor'),(N'Brown'),(N'Wilson'),(N'Evans'),(N'Khan'),(N'Murphy'),(N'Roberts'),(N'Walker')) l(LastName);
GO
