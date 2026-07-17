/* ==========================================================
   TRACKTOPIC - Script de criacao do banco de dados (SQL Server)
   Rode este script no SSMS, Azure Data Studio ou via sqlcmd
   ========================================================== */

-- Se preferir criar o banco manualmente, comente as 3 linhas abaixo
IF DB_ID('tracktopic') IS NULL
BEGIN
    CREATE DATABASE tracktopic;
END
GO

USE tracktopic;
GO

-- ------------------------------------------------------------
-- Tabela de usuarios cadastrados (numero de WhatsApp)
-- ------------------------------------------------------------
IF OBJECT_ID('dbo.Users', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Users (
        Id            INT IDENTITY(1,1) PRIMARY KEY,
        Name          NVARCHAR(120)     NULL,
        PhoneNumber   NVARCHAR(20)      NOT NULL UNIQUE, -- formato E.164, ex: +5511999999999
        Active        BIT               NOT NULL DEFAULT 1,
        CreatedAt     DATETIME2         NOT NULL DEFAULT SYSUTCDATETIME(),
        UpdatedAt     DATETIME2         NOT NULL DEFAULT SYSUTCDATETIME()
    );
END
GO

-- ------------------------------------------------------------
-- Tabela de controle de noticias ja enviadas (evita duplicidade)
-- ------------------------------------------------------------
IF OBJECT_ID('dbo.SentNews', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.SentNews (
        Id          INT IDENTITY(1,1) PRIMARY KEY,
        NewsLink    NVARCHAR(1000)  NOT NULL UNIQUE,
        NewsTitle   NVARCHAR(500)   NOT NULL,
        SourceName  NVARCHAR(150)   NULL,
        Keyword     NVARCHAR(150)   NULL,
        SentAt      DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME()
    );
END
GO

-- ------------------------------------------------------------
-- Tabela de log de envios (auditoria simples, opcional)
-- ------------------------------------------------------------
IF OBJECT_ID('dbo.SendLog', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.SendLog (
        Id            INT IDENTITY(1,1) PRIMARY KEY,
        UserId        INT             NOT NULL FOREIGN KEY REFERENCES dbo.Users(Id),
        SentNewsId    INT             NOT NULL FOREIGN KEY REFERENCES dbo.SentNews(Id),
        Status        NVARCHAR(20)    NOT NULL DEFAULT 'sent', -- sent | failed
        ErrorMessage  NVARCHAR(500)   NULL,
        CreatedAt     DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME()
    );
END
GO

PRINT 'Banco "tracktopic" e tabelas criados com sucesso.';
