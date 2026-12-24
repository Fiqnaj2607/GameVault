-- 02: Tables, keys, relationships and constraints.
-- Core business tables: Categories, Products, Orders, OrderItems. Users is the authentication table.
USE GameVaultDB;  -- remove this line on shared hosting
GO
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

SET XACT_ABORT ON;
BEGIN TRANSACTION;

CREATE TABLE dbo.Categories
(
    CategoryId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Categories PRIMARY KEY,
    Name       NVARCHAR(50)      NOT NULL CONSTRAINT UQ_Categories_Name UNIQUE
);

CREATE TABLE dbo.Users
(
    UserId       INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Users PRIMARY KEY,
    FullName     NVARCHAR(100) NOT NULL,
    Email        NVARCHAR(256) NOT NULL CONSTRAINT UQ_Users_Email UNIQUE,
    PasswordHash NVARCHAR(200) NOT NULL,
    Role         NVARCHAR(20)  NOT NULL CONSTRAINT DF_Users_Role DEFAULT N'Customer'
                 CONSTRAINT CK_Users_Role CHECK (Role IN (N'Customer', N'Admin')),
    Phone        NVARCHAR(25)  NOT NULL CONSTRAINT DF_Users_Phone DEFAULT N'',
    CreatedAt    DATETIME2(0)  NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSUTCDATETIME()
);

-- One row per platform edition, because each edition has its own price, stock and cover.
CREATE TABLE dbo.Products
(
    ProductId     INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Products PRIMARY KEY,
    CategoryId    INT            NOT NULL CONSTRAINT FK_Products_Categories REFERENCES dbo.Categories (CategoryId),
    Title         NVARCHAR(150)  NOT NULL,
    Platform      VARCHAR(3)     NOT NULL CONSTRAINT CK_Products_Platform CHECK (Platform IN ('PS4', 'PS5')),
    Description   NVARCHAR(2000) NOT NULL,
    Price         DECIMAL(10,2)  NOT NULL CONSTRAINT CK_Products_Price CHECK (Price > 0),
    StockQuantity INT            NOT NULL CONSTRAINT CK_Products_Stock CHECK (StockQuantity >= 0),
    ProductFormat NVARCHAR(20)   NOT NULL CONSTRAINT DF_Products_Format DEFAULT N'Physical Disc'
                  CONSTRAINT CK_Products_Format CHECK (ProductFormat IN (N'Physical Disc', N'Code in Box')),
    ImageUrl      NVARCHAR(300)  NOT NULL CONSTRAINT DF_Products_Image DEFAULT N'',
    IsActive      BIT            NOT NULL CONSTRAINT DF_Products_IsActive DEFAULT 1  -- 0 = removed from store, order history kept
);

CREATE UNIQUE INDEX UX_Products_Title_Platform ON dbo.Products (Title, Platform) WHERE IsActive = 1;
CREATE INDEX IX_Products_CategoryId ON dbo.Products (CategoryId);

CREATE TABLE dbo.Orders
(
    OrderId            NVARCHAR(20)  NOT NULL CONSTRAINT PK_Orders PRIMARY KEY,
    UserId             INT           NOT NULL CONSTRAINT FK_Orders_Users REFERENCES dbo.Users (UserId),
    CreatedAt          DATETIME2(0)  NOT NULL CONSTRAINT DF_Orders_CreatedAt DEFAULT SYSUTCDATETIME(),
    Status             NVARCHAR(30)  NOT NULL CONSTRAINT DF_Orders_Status DEFAULT N'Order Received'
                       CONSTRAINT CK_Orders_Status CHECK (Status IN (N'Order Received', N'Preparing Package', N'Out for Delivery', N'Delivered', N'Cancelled')),
    CancellationStatus NVARCHAR(20)  NOT NULL CONSTRAINT DF_Orders_CancelStatus DEFAULT N''
                       CONSTRAINT CK_Orders_CancelStatus CHECK (CancellationStatus IN (N'', N'Pending Review', N'Approved', N'Rejected')),
    CancellationReason NVARCHAR(300) NOT NULL CONSTRAINT DF_Orders_CancelReason DEFAULT N'',
    TrackingNumber     NVARCHAR(100) NOT NULL CONSTRAINT DF_Orders_Tracking DEFAULT N'',
    PaymentMethod      NVARCHAR(30)  NOT NULL
                       CONSTRAINT CK_Orders_Payment CHECK (PaymentMethod IN (N'Online Banking (Demo)', N'Card (Demo)', N'PayPal (Demo)')),
    ShipName           NVARCHAR(100) NOT NULL,
    ShipPhone          NVARCHAR(20)  NOT NULL,
    ShipEmail          NVARCHAR(150) NOT NULL,
    ShipAddress        NVARCHAR(200) NOT NULL,
    ShipPostcode       CHAR(5)       NOT NULL CONSTRAINT CK_Orders_Postcode CHECK (ShipPostcode LIKE '[0-9][0-9][0-9][0-9][0-9]'),
    ShipCity           NVARCHAR(100) NOT NULL,
    ShipState          NVARCHAR(40)  NOT NULL,
    ShipCountry        NVARCHAR(50)  NOT NULL CONSTRAINT DF_Orders_Country DEFAULT N'Malaysia',
    Notes              NVARCHAR(300) NOT NULL CONSTRAINT DF_Orders_Notes DEFAULT N'',
    Subtotal           DECIMAL(10,2) NOT NULL CONSTRAINT CK_Orders_Subtotal CHECK (Subtotal >= 0),
    ShippingFee        DECIMAL(10,2) NOT NULL CONSTRAINT CK_Orders_ShippingFee CHECK (ShippingFee >= 0),
    Total              AS (Subtotal + ShippingFee) PERSISTED
);
CREATE INDEX IX_Orders_UserId ON dbo.Orders (UserId);

CREATE TABLE dbo.OrderItems
(
    OrderItemId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_OrderItems PRIMARY KEY,
    OrderId     NVARCHAR(20)  NOT NULL CONSTRAINT FK_OrderItems_Orders REFERENCES dbo.Orders (OrderId) ON DELETE CASCADE,
    ProductId   INT           NOT NULL CONSTRAINT FK_OrderItems_Products REFERENCES dbo.Products (ProductId),
    Quantity    INT           NOT NULL CONSTRAINT CK_OrderItems_Quantity CHECK (Quantity BETWEEN 1 AND 20),
    UnitPrice   DECIMAL(10,2) NOT NULL CONSTRAINT CK_OrderItems_UnitPrice CHECK (UnitPrice > 0),  -- price at time of purchase
    CONSTRAINT UQ_OrderItems_Order_Product UNIQUE (OrderId, ProductId)
);

COMMIT TRANSACTION;
GO
