using System.Data;
using System.Security.Cryptography;
using Microsoft.Data.SqlClient;
using GameVault_WAF_Project.Models;

namespace GameVault_WAF_Project.Services;

// All data access for GameVault (SQL Server). Every value is passed as a parameter to prevent SQL injection.
public class StoreRepository
{
    private readonly string _connectionString;
    private readonly IConfiguration _config;

    private const string ProductSelect = @"
        SELECT p.ProductId, p.Title, c.Name AS Genre, p.Platform, p.Description, p.Price,
               p.ImageUrl, p.StockQuantity, p.ProductFormat
        FROM dbo.Products p JOIN dbo.Categories c ON c.CategoryId = p.CategoryId
        WHERE p.IsActive = 1";

    public StoreRepository(IConfiguration config)
    {
        _config = config;
        _connectionString = config.GetConnectionString("GameVault")
            ?? throw new InvalidOperationException("Connection string 'GameVault' is missing from appsettings.json.");
        SeedAdmin();
    }

    // ---------- helpers ----------
    private SqlConnection Open()
    {
        var connection = new SqlConnection(_connectionString);
        connection.Open();
        return connection;
    }

    private static SqlCommand Command(SqlConnection connection, string sql, SqlTransaction? tx, (string Name, object Value)[] args)
    {
        var command = new SqlCommand(sql, connection, tx);
        foreach (var (name, value) in args) command.Parameters.AddWithValue(name, value);
        return command;
    }

    private List<T> Query<T>(string sql, Func<SqlDataReader, T> map, params (string, object)[] args)
    {
        using var connection = Open();
        using var command = Command(connection, sql, null, args);
        using var reader = command.ExecuteReader();
        var list = new List<T>();
        while (reader.Read()) list.Add(map(reader));
        return list;
    }

    private int Execute(string sql, params (string, object)[] args)
    {
        using var connection = Open();
        using var command = Command(connection, sql, null, args);
        return command.ExecuteNonQuery();
    }

    private static string Text(SqlDataReader r, string column) => r.GetString(r.GetOrdinal(column));
    private static int Number(SqlDataReader r, string column) => r.GetInt32(r.GetOrdinal(column));
    private static decimal Money(SqlDataReader r, string column) => r.GetDecimal(r.GetOrdinal(column));
    private static bool IsDuplicate(SqlException ex) => ex.Number is 2601 or 2627;

    // ---------- products ----------
    private static Game MapGame(SqlDataReader r) => new()
    {
        Id = Number(r, "ProductId"), Title = Text(r, "Title"), Genre = Text(r, "Genre"),
        Platform = Text(r, "Platform"), Description = Text(r, "Description"), Price = Money(r, "Price"),
        ImageUrl = Text(r, "ImageUrl"), StockQuantity = Number(r, "StockQuantity"), ProductFormat = Text(r, "ProductFormat")
    };

    public List<Game> Products() => Query(ProductSelect + " ORDER BY p.ProductId", MapGame);
    public Game? Product(int id) => Query(ProductSelect + " AND p.ProductId = @id", MapGame, ("@id", id)).FirstOrDefault();
    // Games the signed-in account has ordered. Cancelled orders do not count.
    // Removed (inactive) products stay visible because the customer already bought them.
    public List<Game> Library(int userId) => Query(@"
        SELECT p.ProductId, p.Title, c.Name AS Genre, p.Platform, p.Description, p.Price,
               p.ImageUrl, p.StockQuantity, p.ProductFormat
        FROM dbo.Products p JOIN dbo.Categories c ON c.CategoryId = p.CategoryId
        WHERE EXISTS (SELECT 1 FROM dbo.OrderItems i JOIN dbo.Orders o ON o.OrderId = i.OrderId
                      WHERE i.ProductId = p.ProductId AND o.UserId = @user AND o.Status <> N'Cancelled')
        ORDER BY p.Title, p.Platform", MapGame, ("@user", userId));

    public List<string> Categories() => Query("SELECT Name FROM dbo.Categories ORDER BY CategoryId", r => r.GetString(0));

    public bool SaveProduct(ProductForm input, out string error)
    {
        error = "";
        if (!new[] { "PS4", "PS5" }.Contains(input.Platform) || !new[] { "Physical Disc", "Code in Box" }.Contains(input.ProductFormat))
        { error = "Invalid platform or product format."; return false; }
        var image = (input.ImageUrl ?? "").Trim();
        if (image != "" && !(image.StartsWith("/images/", StringComparison.Ordinal) && !image.Contains("..")))
        { error = "Images must use /images/... paths."; return false; }
        var categoryId = Query("SELECT CategoryId FROM dbo.Categories WHERE Name = @name", r => r.GetInt32(0), ("@name", input.Genre)).FirstOrDefault();
        if (categoryId == 0) { error = "Invalid genre."; return false; }

        var sql = input.Id == 0
            ? @"INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
                VALUES (@category, @title, @platform, @description, @price, @stock, @format, @image)"
            : @"UPDATE dbo.Products SET CategoryId = @category, Title = @title, Platform = @platform, Description = @description,
                Price = @price, StockQuantity = @stock, ProductFormat = @format, ImageUrl = @image
                WHERE ProductId = @id AND IsActive = 1";
        try
        {
            var rows = Execute(sql, ("@id", input.Id), ("@category", categoryId), ("@title", input.Title.Trim()),
                ("@platform", input.Platform), ("@description", input.Description.Trim()), ("@price", input.Price),
                ("@stock", input.StockQuantity), ("@format", input.ProductFormat), ("@image", image));
            if (rows == 0) { error = "Product was not found."; return false; }
            return true;
        }
        catch (SqlException ex) when (IsDuplicate(ex)) { error = "This title already exists for that console."; return false; }
    }

    // Soft delete: old orders still need the product row.
    public bool DeleteProduct(int id) => Execute("UPDATE dbo.Products SET IsActive = 0 WHERE ProductId = @id AND IsActive = 1", ("@id", id)) == 1;

    // ---------- users ----------
    private const string UserSelect = "SELECT UserId, FullName, Email, PasswordHash, Role, Phone FROM dbo.Users";
    private static StoreUser MapUser(SqlDataReader r) => new()
    {
        Id = Number(r, "UserId"), Name = Text(r, "FullName"), Email = Text(r, "Email"),
        PasswordHash = Text(r, "PasswordHash"), Role = Text(r, "Role"), Phone = Text(r, "Phone")
    };

    public StoreUser? UserByEmail(string email) => Query(UserSelect + " WHERE Email = @email", MapUser, ("@email", email.Trim())).FirstOrDefault();
    public StoreUser? UserById(int id) => Query(UserSelect + " WHERE UserId = @id", MapUser, ("@id", id)).FirstOrDefault();
    public List<StoreUser> Customers() => Query(UserSelect + " WHERE Role = N'Customer' ORDER BY FullName", MapUser);

    private void InsertUser(string name, string email, string password, string role) => Execute(
        "INSERT INTO dbo.Users (FullName, Email, PasswordHash, Role) VALUES (@name, @email, @hash, @role)",
        ("@name", name.Trim()), ("@email", email.Trim().ToLowerInvariant()), ("@hash", HashPassword(password)), ("@role", role));

    public bool Register(RegisterForm form, out StoreUser? user)
    {
        user = null;
        if (UserByEmail(form.Email) != null) return false;
        try { InsertUser(form.Name, form.Email, form.Password, "Customer"); }
        catch (SqlException ex) when (IsDuplicate(ex)) { return false; }
        user = UserByEmail(form.Email);
        return true;
    }

    private void SeedAdmin()
    {
        var email = _config["GAMEVAULT_ADMIN_EMAIL"];
        var password = _config["GAMEVAULT_ADMIN_PASSWORD"];
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password) || password.Length < 12) return;
        if (Query("SELECT UserId FROM dbo.Users WHERE Role = N'Admin'", r => r.GetInt32(0)).Count > 0) return;
        if (UserByEmail(email) == null) InsertUser("GameVault Admin", email, password, "Admin");
    }

    public bool UpdateProfile(int userId, string name, string? phone) => Execute(
        "UPDATE dbo.Users SET FullName = @name, Phone = @phone WHERE UserId = @id",
        ("@name", name.Trim()), ("@phone", (phone ?? "").Trim()), ("@id", userId)) == 1;

    public bool ChangePassword(int userId, string current, string next)
    {
        var user = UserById(userId);
        if (user == null || !VerifyPassword(current, user.PasswordHash)) return false;
        return Execute("UPDATE dbo.Users SET PasswordHash = @hash WHERE UserId = @id", ("@hash", HashPassword(next)), ("@id", userId)) == 1;
    }

    public static string HashPassword(string password)
    {
        byte[] salt = RandomNumberGenerator.GetBytes(16);
        byte[] hash = Rfc2898DeriveBytes.Pbkdf2(password, salt, 210000, HashAlgorithmName.SHA256, 32);
        return "pbkdf2$210000$" + Convert.ToBase64String(salt) + "$" + Convert.ToBase64String(hash);
    }
    public static bool VerifyPassword(string password, string encoded)
    {
        try
        {
            var parts = encoded.Split('$');
            if (parts.Length != 4 || parts[0] != "pbkdf2") return false;
            int iterations = int.Parse(parts[1]);
            if (iterations < 100000 || iterations > 1000000) return false;
            var salt = Convert.FromBase64String(parts[2]); var correct = Convert.FromBase64String(parts[3]);
            var given = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, HashAlgorithmName.SHA256, correct.Length);
            return CryptographicOperations.FixedTimeEquals(given, correct);
        }
        catch { return false; }
    }

    // ---------- orders ----------
    private List<StoreOrder> Orders(string where, params (string, object)[] args)
    {
        var orders = Query("SELECT o.* FROM dbo.Orders o " + where + " ORDER BY o.CreatedAt DESC", r => new StoreOrder
        {
            Id = Text(r, "OrderId"), UserId = Number(r, "UserId"),
            CreatedAt = DateTime.SpecifyKind(r.GetDateTime(r.GetOrdinal("CreatedAt")), DateTimeKind.Utc),
            Status = Text(r, "Status"), CancellationStatus = Text(r, "CancellationStatus"),
            CancellationReason = Text(r, "CancellationReason"), TrackingNumber = Text(r, "TrackingNumber"),
            PaymentMethod = Text(r, "PaymentMethod"), Subtotal = Money(r, "Subtotal"),
            Shipping = Money(r, "ShippingFee"), Total = Money(r, "Total"),
            ShippingAddress = new ShippingAddress
            {
                Name = Text(r, "ShipName"), Phone = Text(r, "ShipPhone"), Email = Text(r, "ShipEmail"),
                Address = Text(r, "ShipAddress"), Postcode = Text(r, "ShipPostcode"), City = Text(r, "ShipCity"),
                State = Text(r, "ShipState"), Country = Text(r, "ShipCountry"), Notes = Text(r, "Notes")
            }
        }, args);

        var byId = orders.ToDictionary(o => o.Id);
        var items = Query(@"SELECT i.OrderId, i.ProductId, i.Quantity, i.UnitPrice, p.Title, p.Platform, p.ProductFormat, p.ImageUrl
            FROM dbo.OrderItems i JOIN dbo.Products p ON p.ProductId = i.ProductId
            JOIN dbo.Orders o ON o.OrderId = i.OrderId " + where, r => (OrderId: Text(r, "OrderId"), Item: new StoreOrderItem
        {
            Id = Number(r, "ProductId"), Quantity = Number(r, "Quantity"), UnitPrice = Money(r, "UnitPrice"),
            Title = Text(r, "Title"), Platform = Text(r, "Platform"), ProductFormat = Text(r, "ProductFormat"),
            ImageUrl = Text(r, "ImageUrl")
        }), args);
        foreach (var (orderId, item) in items)
            if (byId.TryGetValue(orderId, out var order)) order.Items.Add(item);
        return orders;
    }

    public List<StoreOrder> OrdersFor(int userId) => Orders("WHERE o.UserId = @user", ("@user", userId));
    public List<StoreOrder> AllOrders() => Orders("");
    public StoreOrder? OrderFor(string id, int userId) => Orders("WHERE o.OrderId = @id AND o.UserId = @user", ("@id", id), ("@user", userId)).FirstOrDefault();

    public bool RequestCancellation(int userId, string orderId, string reason) => Execute(
        @"UPDATE dbo.Orders SET CancellationStatus = N'Pending Review', CancellationReason = @reason
          WHERE OrderId = @id AND UserId = @user AND CancellationStatus = N''
            AND Status IN (N'Order Received', N'Preparing Package')",
        ("@reason", reason.Trim()), ("@id", orderId), ("@user", userId)) == 1;

    public bool UpdateOrder(string id, string status, string? decision, string? tracking)
    {
        decision ??= "";
        var positions = new[] { "Order Received", "Preparing Package", "Out for Delivery", "Delivered" };
        if (!positions.Contains(status) && status != "Cancelled") return false;
        if (decision is not ("" or "Approved" or "Rejected")) return false;
        if ((tracking ?? "").Length > 100) return false;

        using var connection = Open();
        using var tx = connection.BeginTransaction();  // rolled back automatically unless committed

        string current, cancellation;
        using (var read = Command(connection, "SELECT Status, CancellationStatus FROM dbo.Orders WITH (UPDLOCK) WHERE OrderId = @id", tx, new (string, object)[] { ("@id", id) }))
        using (var r = read.ExecuteReader())
        {
            if (!r.Read()) return false;
            current = r.GetString(0);
            cancellation = r.GetString(1);
        }
        if (current is "Cancelled" or "Delivered") return false;

        if (decision == "Approved")
        {
            if (cancellation != "Pending Review" || status != "Cancelled") return false;
            cancellation = "Approved";
            using var restock = Command(connection, @"UPDATE p SET p.StockQuantity = p.StockQuantity + i.Quantity
                FROM dbo.Products p JOIN dbo.OrderItems i ON i.ProductId = p.ProductId WHERE i.OrderId = @id", tx, new (string, object)[] { ("@id", id) });
            restock.ExecuteNonQuery();
        }
        else
        {
            if (status == "Cancelled" || Array.IndexOf(positions, status) < Array.IndexOf(positions, current)) return false;
            if (cancellation == "Pending Review" && status != current) return false;
            if (decision == "Rejected")
            {
                if (cancellation != "Pending Review") return false;
                cancellation = "Rejected";
            }
        }

        using var update = Command(connection,
            "UPDATE dbo.Orders SET Status = @status, CancellationStatus = @cancel, TrackingNumber = @tracking WHERE OrderId = @id", tx,
            new (string, object)[] { ("@status", status), ("@cancel", cancellation), ("@tracking", (tracking ?? "").Trim()), ("@id", id) });
        update.ExecuteNonQuery();
        tx.Commit();
        return true;
    }

    public bool PlaceOrder(int userId, CheckoutRequest input, out StoreOrder? order, out string error)
    {
        order = null; error = "";
        if (input.Items == null || input.Items.Count == 0 || input.Items.Count > 50) { error = "Cart is empty or too large."; return false; }
        var address = input.ShippingAddress;
        if (address == null || !System.ComponentModel.DataAnnotations.Validator.TryValidateObject(address, new System.ComponentModel.DataAnnotations.ValidationContext(address), new List<System.ComponentModel.DataAnnotations.ValidationResult>(), true))
        { error = "Please enter a valid delivery address."; return false; }
        if (!new[] { "Online Banking (Demo)", "Card (Demo)", "PayPal (Demo)" }.Contains(input.PaymentMethod)) { error = "Select a valid demo payment method."; return false; }
        if (!new[] { "Johor", "Kedah", "Kelantan", "Melaka", "Negeri Sembilan", "Pahang", "Perak", "Perlis", "Pulau Pinang", "Sabah", "Sarawak", "Selangor", "Terengganu", "W.P. Kuala Lumpur", "W.P. Putrajaya", "W.P. Labuan" }.Contains(address.State)) { error = "Invalid state."; return false; }
        if (input.Items.GroupBy(x => x.Id).Any(g => g.Count() > 1)) { error = "Duplicate products are not allowed."; return false; }
        if (input.Items.Any(x => x.Quantity < 1 || x.Quantity > 20)) { error = "Quantity must be between 1 and 20."; return false; }

        var lines = new DataTable();
        lines.Columns.Add("ProductId", typeof(int));
        lines.Columns.Add("Quantity", typeof(int));
        foreach (var item in input.Items) lines.Rows.Add(item.Id, item.Quantity);

        var orderId = "GV-" + Guid.NewGuid().ToString("N")[..12].ToUpperInvariant();
        try
        {
            using var connection = Open();
            using var command = new SqlCommand("dbo.usp_PlaceOrder", connection) { CommandType = CommandType.StoredProcedure };
            var p = command.Parameters;
            p.AddWithValue("@OrderId", orderId);
            p.AddWithValue("@UserId", userId);
            p.AddWithValue("@PaymentMethod", input.PaymentMethod);
            p.AddWithValue("@ShipName", address.Name.Trim());
            p.AddWithValue("@ShipPhone", address.Phone.Trim());
            p.AddWithValue("@ShipEmail", address.Email.Trim());
            p.AddWithValue("@ShipAddress", address.Address.Trim());
            p.AddWithValue("@ShipPostcode", address.Postcode);
            p.AddWithValue("@ShipCity", address.City.Trim());
            p.AddWithValue("@ShipState", address.State);
            p.AddWithValue("@Notes", (address.Notes ?? "").Trim());
            var table = p.AddWithValue("@Items", lines);
            table.SqlDbType = SqlDbType.Structured;
            table.TypeName = "dbo.OrderLineList";
            command.ExecuteNonQuery();
        }
        catch (SqlException ex) when (ex.Number is 50001 or 50002) { error = ex.Message; return false; }

        order = OrderFor(orderId, userId);
        return order != null;
    }
}
