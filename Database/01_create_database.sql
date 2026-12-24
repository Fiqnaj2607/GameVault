-- 01: LOCAL computer only. Hosting providers create the database for you, so skip this file there.
IF DB_ID(N'GameVaultDB') IS NULL
    CREATE DATABASE GameVaultDB;
GO
