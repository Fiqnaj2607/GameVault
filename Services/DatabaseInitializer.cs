using System.Text.RegularExpressions;
using Microsoft.Data.SqlClient;

namespace GameVault_WAF_Project.Services;

// Runs at startup: creates the database, tables, stored procedure and products only if they are missing.
// It uses the same .sql files in the Database folder that go into the report.
public static class DatabaseInitializer
{
    public static void Initialize(IConfiguration config, string contentRoot)
    {
        var connectionString = config.GetConnectionString("GameVault")
            ?? throw new InvalidOperationException("Connection string 'GameVault' is missing from appsettings.json.");

        CreateDatabaseIfMissing(connectionString);

        using var connection = new SqlConnection(connectionString);
        connection.Open();
        var folder = Path.Combine(contentRoot, "Database");

        if (IsMissing(connection, "SELECT OBJECT_ID(N'dbo.Products')"))
            RunScript(connection, Path.Combine(folder, "02_tables.sql"));

        if (IsMissing(connection, "SELECT OBJECT_ID(N'dbo.usp_PlaceOrder')"))
            RunScript(connection, Path.Combine(folder, "03_stored_procedures.sql"));

        if (IsMissing(connection, "SELECT TOP 1 CategoryId FROM dbo.Categories"))
            RunScript(connection, Path.Combine(folder, "04_seed_data.sql"));
    }

    private static void CreateDatabaseIfMissing(string connectionString)
    {
        var target = new SqlConnectionStringBuilder(connectionString);
        var name = target.InitialCatalog;
        try
        {
            using var test = new SqlConnection(connectionString);
            test.Open();
        }
        catch (SqlException ex) when (ex.Number == 4060)  // server found, database does not exist yet
        {
            target.InitialCatalog = "master";
            using var master = new SqlConnection(target.ConnectionString);
            master.Open();
            using var create = new SqlCommand($"CREATE DATABASE [{name.Replace("]", "]]")}]", master);
            create.ExecuteNonQuery();
            SqlConnection.ClearAllPools();
        }
    }

    private static bool IsMissing(SqlConnection connection, string sql)
    {
        using var command = new SqlCommand(sql, connection);
        var result = command.ExecuteScalar();
        return result == null || result == DBNull.Value;
    }

    private static void RunScript(SqlConnection connection, string path)
    {
        // GO is a tool separator, not SQL, so split on it. The connection already points at the right database.
        var batches = Regex.Split(File.ReadAllText(path), @"^\s*GO\s*$", RegexOptions.Multiline | RegexOptions.IgnoreCase);
        foreach (var batch in batches)
        {
            var sql = Regex.Replace(batch, @"^\s*USE\s+.*$", "", RegexOptions.Multiline | RegexOptions.IgnoreCase);
            if (string.IsNullOrWhiteSpace(sql)) continue;
            using var command = new SqlCommand(sql, connection);
            command.ExecuteNonQuery();
        }
    }
}
