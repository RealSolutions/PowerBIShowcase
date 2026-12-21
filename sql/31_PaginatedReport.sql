/* 31  Paginated report
   Page "31 Paginated report"  ->  tables dbo.v31_Paginated_Invoice (header) and dbo.v31_Paginated_InvoiceLine (lines)
   Invoice data suits a pixel-perfect, printable paginated report (one invoice per page, every line listed).
   The Power BI page previews the data in a table; paginated\InvoiceList.rdl is the paginated
   report itself (open it in Power BI Report Builder). Its dataset query is the view below.  */
DROP VIEW  IF EXISTS dbo.v31_Paginated_InvoiceReport;
DROP TABLE IF EXISTS dbo.v31_Paginated_InvoiceLine;
DROP TABLE IF EXISTS dbo.v31_Paginated_Invoice;
GO
CREATE TABLE dbo.v31_Paginated_Invoice (
    InvoiceNo    nvarchar(10) NOT NULL PRIMARY KEY,
    InvoiceDate  date         NOT NULL,
    CustomerName nvarchar(60) NOT NULL,
    CustomerCity nvarchar(40) NOT NULL
);
CREATE TABLE dbo.v31_Paginated_InvoiceLine (
    InvoiceLineId int IDENTITY PRIMARY KEY,
    InvoiceNo     nvarchar(10)  NOT NULL REFERENCES dbo.v31_Paginated_Invoice (InvoiceNo),
    LineNumber    int           NOT NULL,
    Product       nvarchar(40)  NOT NULL,
    Quantity      int           NOT NULL,
    UnitPrice     decimal(10,2) NOT NULL
);
INSERT dbo.v31_Paginated_Invoice (InvoiceNo, InvoiceDate, CustomerName, CustomerCity)
SELECT CONCAT(N'INV', FORMAT(10000 + n, '00000')),
       DATEADD(day, -(ABS(CHECKSUM(NEWID())) % 90), CAST('2026-12-21' AS date)),
       CHOOSE(1 + n % 8, N'Acorn Interiors Ltd', N'Bluebell Catering', N'Castle Builders', N'Dovetail Joinery',
                         N'Elm Street Dental', N'Fernhill Farm Shop', N'Granite IT Services', N'Harbour Hotels'),
       CHOOSE(1 + n % 8, N'Leeds', N'York', N'Durham', N'Bath', N'Chester', N'Hereford', N'Reading', N'Plymouth')
FROM (SELECT TOP (40) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) n;

INSERT dbo.v31_Paginated_InvoiceLine (InvoiceNo, LineNumber, Product, Quantity, UnitPrice)
SELECT i.InvoiceNo, l.n, p.Product, 1 + ABS(CHECKSUM(NEWID())) % 20, p.Price
FROM dbo.v31_Paginated_Invoice i
CROSS APPLY (SELECT TOP (2 + ABS(CHECKSUM(i.InvoiceNo)) % 6) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) l
CROSS APPLY (SELECT TOP (1) * FROM (VALUES (N'A4 paper (box)',24.50),(N'Toner cartridge',68.00),(N'Desk chair',145.00),
                                            (N'Monitor 27"',199.00),(N'USB-C dock',129.00),(N'Whiteboard',85.00),
                                            (N'Filing cabinet',110.00),(N'Desk lamp',32.00)) v(Product, Price)
             WHERE l.n > 0 ORDER BY NEWID()) p;
GO
CREATE VIEW dbo.v31_Paginated_InvoiceReport AS
SELECT i.InvoiceNo, i.InvoiceDate, i.CustomerName, i.CustomerCity,
       l.LineNumber, l.Product, l.Quantity, l.UnitPrice, CAST(l.Quantity * l.UnitPrice AS decimal(12,2)) AS LineTotal
FROM dbo.v31_Paginated_Invoice i
JOIN dbo.v31_Paginated_InvoiceLine l ON l.InvoiceNo = i.InvoiceNo;
GO
