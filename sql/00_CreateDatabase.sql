/* =====================================================================
   00  Create the PowerBIShowcase database
   Run against master. deploy.ps1 runs this first, then 01..38 and 39.
   Every visual has its own table(s), named  dbo.vNN_<Visual>_<Subject>,
   so you can lift one script and the matching DAX into your own report.
   ===================================================================== */
IF DB_ID(N'PowerBIShowcase') IS NULL
    CREATE DATABASE PowerBIShowcase;
GO
