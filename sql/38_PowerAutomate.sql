/* 38  Power Automate for Power BI
   Page "38 Power Automate"  ->  table dbo.v38_PowerAutomate_OverdueInvoices
   Overdue invoices. The Power Automate visual is a button on the report: the user filters to the
   invoices they want and clicks it, and a flow runs with those rows (for example, emailing a
   reminder to each customer). Needs a Power Automate licence and sign-in; add it by hand (see README).
   Visual fields: Power Automate data = InvoiceNo, CustomerName, ContactEmail, AmountDue, DaysOverdue  */
DROP TABLE IF EXISTS dbo.v38_PowerAutomate_OverdueInvoices;
CREATE TABLE dbo.v38_PowerAutomate_OverdueInvoices (
    InvoiceNo    nvarchar(10)  NOT NULL PRIMARY KEY,
    CustomerName nvarchar(60)  NOT NULL,
    ContactEmail nvarchar(80)  NOT NULL,
    DueDate      date          NOT NULL,
    AmountDue    decimal(10,2) NOT NULL,
    DaysOverdue  AS DATEDIFF(day, DueDate, CAST('2026-12-21' AS date))
);
INSERT dbo.v38_PowerAutomate_OverdueInvoices (InvoiceNo, CustomerName, ContactEmail, DueDate, AmountDue)
SELECT CONCAT(N'INV', FORMAT(20000 + n, '00000')), c.Name, c.Email,
       DATEADD(day, -(1 + ABS(CHECKSUM(NEWID())) % 120), CAST('2026-12-21' AS date)),
       100 + ABS(CHECKSUM(NEWID())) % 900000 / 100.0
FROM (SELECT TOP (30) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) n FROM sys.all_objects) n
CROSS APPLY (SELECT CHOOSE(1 + n % 5, N'Acorn Interiors Ltd', N'Bluebell Catering', N'Castle Builders', N'Dovetail Joinery', N'Fernhill Farm Shop') AS Name,
                    CHOOSE(1 + n % 5, N'accounts@acorn.example', N'finance@bluebell.example', N'ap@castle.example',
                                      N'office@dovetail.example', N'hello@fernhill.example') AS Email) c;
GO
