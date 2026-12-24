-- 05: Checks and queries to show during the presentation.
USE GameVaultDB;
GO
SELECT Platform, COUNT(*) AS Products FROM dbo.Products GROUP BY Platform;   -- PS4 = 24, PS5 = 25
SELECT p.ProductId, p.Title, p.Platform, c.Name AS Category, p.Price, p.StockQuantity, p.ImageUrl
  FROM dbo.Products p JOIN dbo.Categories c ON c.CategoryId = p.CategoryId
 ORDER BY p.ProductId;
SELECT o.OrderId, u.Email, p.Title, p.Platform, i.Quantity, i.UnitPrice, o.ShippingFee, o.Total, o.Status
  FROM dbo.Orders o
  JOIN dbo.Users u ON u.UserId = o.UserId
  JOIN dbo.OrderItems i ON i.OrderId = o.OrderId
  JOIN dbo.Products p ON p.ProductId = i.ProductId
 ORDER BY o.CreatedAt DESC;
GO
