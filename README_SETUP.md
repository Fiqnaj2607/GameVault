# GameVault setup (VS Code + SQL Server, Windows)

## Run it
Needs the .NET 10 SDK and SQL Server LocalDB (both can come with Visual Studio), and internet the first time
so the SQL package can download.

- Visual Studio: open the .slnx file and press F5.
- VS Code: open this folder. Choose "Allow Automatic Tasks" the first time, and the site starts by itself.

The database is created and filled automatically on first run. No scripts need to be run by hand.

### Admin account (once per computer)
    dotnet user-secrets set "GAMEVAULT_ADMIN_EMAIL" "admin@example.test"
    dotnet user-secrets set "GAMEVAULT_ADMIN_PASSWORD" "<your own password, 12+ characters>"
Restart the app afterwards.

## Database design
| Table | Purpose | Keys |
|---|---|---|
| Categories | 10 genres | PK CategoryId, unique Name |
| Products | 49 platform editions: price, stock, format, cover | PK ProductId, FK CategoryId, unique Title+Platform (active) |
| Orders | order header, delivery address, status | PK OrderId, FK UserId |
| OrderItems | products in each order, price at purchase | PK OrderItemId, FK OrderId, FK ProductId |
| Users (supporting) | login and role | PK UserId, unique Email |

Relationships: Categories 1-M Products; Users 1-M Orders; Orders 1-M OrderItems; Products 1-M OrderItems.
Stored procedure: `usp_PlaceOrder` checks and reduces stock and saves the order in one transaction.
Data access: ADO.NET (Microsoft.Data.SqlClient) with parameterised queries.

## Publishing (MonsterASP.NET / Somee)
Create an empty database at the host. The app fills it on first start. Put the host's
connection string in `appsettings.json` of the published copy. Set the admin email and password
in the host's configuration, or register an account and set its Role to 'Admin' with an UPDATE query.

## Notes
Payments and delivery are simulated. Stock numbers in the seed data are sample values.
