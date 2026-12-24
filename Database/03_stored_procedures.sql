-- 03: Stored procedure used by checkout. Called from Services/StoreRepository.cs (PlaceOrder).
USE GameVaultDB;  -- remove this line on shared hosting
GO
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

CREATE TYPE dbo.OrderLineList AS TABLE
(
    ProductId INT NOT NULL PRIMARY KEY,
    Quantity  INT NOT NULL CHECK (Quantity BETWEEN 1 AND 20)
);
GO

CREATE PROCEDURE dbo.usp_PlaceOrder
    @OrderId NVARCHAR(20), @UserId INT, @PaymentMethod NVARCHAR(30),
    @ShipName NVARCHAR(100), @ShipPhone NVARCHAR(20), @ShipEmail NVARCHAR(150),
    @ShipAddress NVARCHAR(200), @ShipPostcode CHAR(5), @ShipCity NVARCHAR(100),
    @ShipState NVARCHAR(40), @Notes NVARCHAR(300),
    @Items dbo.OrderLineList READONLY
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;  -- any error rolls back the whole order

    IF NOT EXISTS (SELECT 1 FROM @Items)
        THROW 50001, 'Your cart is empty.', 1;

    BEGIN TRANSACTION;

    -- Check and reduce stock in one statement so two customers cannot buy the last copy.
    UPDATE p
       SET p.StockQuantity = p.StockQuantity - i.Quantity
      FROM dbo.Products AS p
      JOIN @Items AS i ON i.ProductId = p.ProductId
     WHERE p.IsActive = 1 AND p.StockQuantity >= i.Quantity;

    IF @@ROWCOUNT <> (SELECT COUNT(*) FROM @Items)
        THROW 50002, 'A product is unavailable or has insufficient stock.', 1;

    DECLARE @Subtotal DECIMAL(10,2) =
        (SELECT SUM(p.Price * i.Quantity) FROM @Items AS i JOIN dbo.Products AS p ON p.ProductId = i.ProductId);
    DECLARE @ShippingFee DECIMAL(10,2) =
        CASE WHEN @ShipState IN (N'Sabah', N'Sarawak', N'W.P. Labuan') THEN 18 ELSE 10 END;

    INSERT INTO dbo.Orders (OrderId, UserId, PaymentMethod, ShipName, ShipPhone, ShipEmail, ShipAddress,
                            ShipPostcode, ShipCity, ShipState, Notes, Subtotal, ShippingFee)
    VALUES (@OrderId, @UserId, @PaymentMethod, @ShipName, @ShipPhone, @ShipEmail, @ShipAddress,
            @ShipPostcode, @ShipCity, @ShipState, @Notes, @Subtotal, @ShippingFee);

    INSERT INTO dbo.OrderItems (OrderId, ProductId, Quantity, UnitPrice)
    SELECT @OrderId, p.ProductId, i.Quantity, p.Price
      FROM @Items AS i JOIN dbo.Products AS p ON p.ProductId = i.ProductId;

    COMMIT TRANSACTION;

    SELECT @Subtotal + @ShippingFee AS Total;
END
GO
