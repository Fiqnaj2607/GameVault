-- 04: Categories and the 49 PlayStation products. Run once, after 02 and 03.
USE GameVaultDB;  -- remove this line on shared hosting
GO
SET QUOTED_IDENTIFIER ON;
SET XACT_ABORT ON;
BEGIN TRANSACTION;

INSERT INTO dbo.Categories (Name) VALUES
    (N'Action'),
    (N'Open World'),
    (N'Adventure'),
    (N'RPG'),
    (N'FPS'),
    (N'Racing'),
    (N'Sports & Rhythm'),
    (N'Horror'),
    (N'Fighting'),
    (N'Family & Co-op');

INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'God of War', 'PS4', N'Journey through Norse mythology with Kratos and Atreus, battling gods and monsters.', 89.00, 10, N'Physical Disc', N'/images/games/GOW.jpg' FROM dbo.Categories WHERE Name = N'Action';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Devil May Cry 5', 'PS4', N'Fight demons using stylish combat, powerful weapons and supernatural abilities.', 99.00, 10, N'Physical Disc', N'/images/games/DVMC_PS4.jpg' FROM dbo.Categories WHERE Name = N'Action';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Devil May Cry 5: Special Edition', 'PS5', N'Fight demons using stylish combat, powerful weapons and supernatural abilities.', 129.00, 10, N'Physical Disc', N'/images/games/DVMC_PS5.jpg' FROM dbo.Categories WHERE Name = N'Action';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Marvel’s Spider-Man: Miles Morales', 'PS4', N'Swing through New York City and master Miles’s superhero abilities.', 129.00, 10, N'Physical Disc', N'/images/games/Spiderman.jpg' FROM dbo.Categories WHERE Name = N'Action';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Marvel’s Spider-Man: Miles Morales', 'PS5', N'Swing through New York City and master Miles’s superhero abilities.', 169.00, 10, N'Physical Disc', N'/images/games/Spiderman.jpg' FROM dbo.Categories WHERE Name = N'Action';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Grand Theft Auto V', 'PS4', N'Explore Los Santos, complete missions and follow the stories of three protagonists.', 99.00, 3, N'Physical Disc', N'/images/games/GTA5_PS4.jpg' FROM dbo.Categories WHERE Name = N'Open World';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Grand Theft Auto V', 'PS5', N'Explore Los Santos, complete missions and follow the stories of three protagonists.', 139.00, 10, N'Physical Disc', N'/images/games/GTA5_PS5.png' FROM dbo.Categories WHERE Name = N'Open World';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Grand Theft Auto VI: Standard Edition', 'PS5', N'Explore Vice City and Leonida as Jason and Lucia navigate a criminal underworld.', 339.00, 10, N'Code in Box', N'/images/games/GTA6.jpeg' FROM dbo.Categories WHERE Name = N'Open World';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Red Dead Redemption 2', 'PS4', N'Follow Arthur Morgan through a changing American frontier.', 129.00, 10, N'Physical Disc', N'/images/games/RDR2.png' FROM dbo.Categories WHERE Name = N'Open World';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Ghost of Tsushima Director’s Cut', 'PS4', N'Defend Tsushima as a samurai navigating an occupied island.', 159.00, 10, N'Physical Disc', N'/images/games/Ghost_PS4.jpg' FROM dbo.Categories WHERE Name = N'Open World';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Ghost of Tsushima Director’s Cut', 'PS5', N'Defend Tsushima as a samurai navigating an occupied island.', 249.00, 4, N'Physical Disc', N'/images/games/Ghost_PS5.jpg' FROM dbo.Categories WHERE Name = N'Open World';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Avatar: Frontiers of Pandora', 'PS5', N'Explore Pandora and protect the Na’vi homeland.', 199.00, 10, N'Physical Disc', N'/images/games/Avatar.jpg' FROM dbo.Categories WHERE Name = N'Adventure';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Stray', 'PS4', N'Guide a lost cat through a futuristic city inhabited by robots.', 109.00, 10, N'Physical Disc', N'/images/games/Stray_PS4.jpg' FROM dbo.Categories WHERE Name = N'Adventure';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Stray', 'PS5', N'Guide a lost cat through a futuristic city inhabited by robots.', 139.00, 5, N'Physical Disc', N'/images/games/Stray_PS5.jpg' FROM dbo.Categories WHERE Name = N'Adventure';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Elden Ring', 'PS4', N'Explore the Lands Between and defeat powerful enemies in a fantasy world.', 159.00, 10, N'Physical Disc', N'/images/games/ER_PS4.jpg' FROM dbo.Categories WHERE Name = N'RPG';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Elden Ring', 'PS5', N'Explore the Lands Between and defeat powerful enemies in a fantasy world.', 189.00, 10, N'Physical Disc', N'/images/games/ER_PS5.png' FROM dbo.Categories WHERE Name = N'RPG';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Hogwarts Legacy', 'PS4', N'Learn spells, explore Hogwarts and uncover ancient magical secrets.', 159.00, 10, N'Physical Disc', N'/images/games/HL_PS4.jpg' FROM dbo.Categories WHERE Name = N'RPG';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Hogwarts Legacy', 'PS5', N'Learn spells, explore Hogwarts and uncover ancient magical secrets.', 199.00, 10, N'Physical Disc', N'/images/games/HL_PS5.jpg' FROM dbo.Categories WHERE Name = N'RPG';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'The Witcher 3: Wild Hunt', 'PS4', N'Play as monster hunter Geralt in a world shaped by difficult choices.', 109.00, 10, N'Physical Disc', N'/images/games/The_Witcher_3_PS4.jpg' FROM dbo.Categories WHERE Name = N'RPG';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'The Witcher 3: Wild Hunt - Complete Edition', 'PS5', N'Play as monster hunter Geralt in a world shaped by difficult choices.', 169.00, 10, N'Physical Disc', N'/images/games/The_Witcher_3_Complete_Edition_PS5.jpg' FROM dbo.Categories WHERE Name = N'RPG';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Battlefield 2042', 'PS4', N'Join large-scale futuristic battles with infantry and military vehicles.', 89.00, 10, N'Physical Disc', N'/images/games/Battlefield_2042_PS4.jpg' FROM dbo.Categories WHERE Name = N'FPS';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Battlefield 2042', 'PS5', N'Join large-scale futuristic battles with infantry and military vehicles.', 119.00, 10, N'Physical Disc', N'/images/games/Battlefield_2042_PS5.jpg' FROM dbo.Categories WHERE Name = N'FPS';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'DOOM Eternal', 'PS4', N'Battle demonic enemies in fast-paced combat across dangerous environments.', 99.00, 10, N'Physical Disc', N'/images/games/DOOM_Eternal_PS4.jpg' FROM dbo.Categories WHERE Name = N'FPS';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Call of Duty: Modern Warfare III (2023)', 'PS4', N'Experience modern military missions and competitive multiplayer modes.', 179.00, 10, N'Physical Disc', N'/images/games/Call_of_Duty_Modern_Warfare_III_PS4.jpg' FROM dbo.Categories WHERE Name = N'FPS';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Call of Duty: Modern Warfare III (2023)', 'PS5', N'Experience modern military missions and competitive multiplayer modes.', 219.00, 0, N'Physical Disc', N'/images/games/Call_of_Duty_Modern_Warfare_III_PS5.jpg' FROM dbo.Categories WHERE Name = N'FPS';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Gran Turismo 7', 'PS4', N'Collect, tune and race cars on realistic motorsport circuits.', 159.00, 10, N'Physical Disc', N'/images/games/Gran_Turismo_7_PS4.jpg' FROM dbo.Categories WHERE Name = N'Racing';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Gran Turismo 7', 'PS5', N'Collect, tune and race cars on realistic motorsport circuits.', 199.00, 10, N'Physical Disc', N'/images/games/Gran_Turismo_7_PS5.jpg' FROM dbo.Categories WHERE Name = N'Racing';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Need for Speed Heat', 'PS4', N'Compete in street races and customize cars in Palm City.', 99.00, 10, N'Physical Disc', N'/images/games/Need_for_Speed_Heat_PS4.jpg' FROM dbo.Categories WHERE Name = N'Racing';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Need for Speed Unbound', 'PS5', N'Build customized cars, compete in street races and evade police pursuits.', 149.00, 10, N'Physical Disc', N'/images/games/Need_for_Speed_Unbound_PS5.jpg' FROM dbo.Categories WHERE Name = N'Racing';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'EA Sports FC 26', 'PS4', N'Build football squads and compete with professional clubs and players.', 279.00, 10, N'Physical Disc', N'/images/games/EA_Sports_FC_26_PS4.jpg' FROM dbo.Categories WHERE Name = N'Sports & Rhythm';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'EA Sports FC 26', 'PS5', N'Build football squads and compete with professional clubs and players.', 289.00, 10, N'Physical Disc', N'/images/games/EA_Sports_FC_26_PS5.jpg' FROM dbo.Categories WHERE Name = N'Sports & Rhythm';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'NBA 2K26', 'PS4', N'Experience professional basketball, create players and challenge NBA teams.', 239.00, 10, N'Physical Disc', N'/images/games/NBA_2K26_PS4.jpg' FROM dbo.Categories WHERE Name = N'Sports & Rhythm';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'NBA 2K26', 'PS5', N'Experience professional basketball, create players and challenge NBA teams.', 269.00, 10, N'Physical Disc', N'/images/games/NBA_2K26_PS5.jpg' FROM dbo.Categories WHERE Name = N'Sports & Rhythm';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Just Dance 2026 Edition', 'PS5', N'Dance to popular tracks and compete with friends using motion controls.', 199.00, 10, N'Code in Box', N'/images/games/Just_Dance_2026_Edition_PS5.jpg' FROM dbo.Categories WHERE Name = N'Sports & Rhythm';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Resident Evil 4 (2023)', 'PS4', N'Join Leon Kennedy on a rescue mission in a village filled with infected enemies.', 159.00, 10, N'Physical Disc', N'/images/games/Resident_Evil_4_PS4.jpg' FROM dbo.Categories WHERE Name = N'Horror';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Resident Evil 4 (2023)', 'PS5', N'Join Leon Kennedy on a rescue mission in a village filled with infected enemies.', 189.00, 10, N'Physical Disc', N'/images/games/Resident_Evil_4_PS5.jpg' FROM dbo.Categories WHERE Name = N'Horror';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Resident Evil Village', 'PS4', N'Explore a sinister village as Ethan Winters and confront terrifying creatures.', 119.00, 10, N'Physical Disc', N'/images/games/Resident_Evil_Village_PS4.jpg' FROM dbo.Categories WHERE Name = N'Horror';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Resident Evil Village', 'PS5', N'Explore a sinister village as Ethan Winters and confront terrifying creatures.', 149.00, 10, N'Physical Disc', N'/images/games/Resident_Evil_Village_PS5.jpg' FROM dbo.Categories WHERE Name = N'Horror';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Until Dawn', 'PS4', N'Guide a group of friends through a night of horror shaped by your choices.', 89.00, 10, N'Physical Disc', N'/images/games/Until_Dawn_PS4.jpg' FROM dbo.Categories WHERE Name = N'Horror';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Until Dawn (Remake)', 'PS5', N'Guide a group of friends through a night of horror shaped by your choices.', 199.00, 10, N'Physical Disc', N'/images/games/Until_Dawn_PS5.jpg' FROM dbo.Categories WHERE Name = N'Horror';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Tekken 8', 'PS5', N'Master unique martial arts styles and compete in intense one-on-one battles.', 179.00, 10, N'Physical Disc', N'/images/games/Tekken_8_PS5.jpg' FROM dbo.Categories WHERE Name = N'Fighting';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Mortal Kombat 1', 'PS5', N'Challenge iconic fighters in a reimagined universe with cinematic battles.', 159.00, 10, N'Physical Disc', N'/images/games/Mortal_Kombat_1_PS5.jpg' FROM dbo.Categories WHERE Name = N'Fighting';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Street Fighter 6', 'PS4', N'Learn fighting techniques and challenge opponents across different modes.', 149.00, 10, N'Physical Disc', N'/images/games/Street_Fighter_6_PS4.jpg' FROM dbo.Categories WHERE Name = N'Fighting';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Street Fighter 6', 'PS5', N'Learn fighting techniques and challenge opponents across different modes.', 179.00, 10, N'Physical Disc', N'/images/games/Street_Fighter_6_PS5.jpg' FROM dbo.Categories WHERE Name = N'Fighting';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Minecraft', 'PS4', N'Gather resources, build structures and survive in vast generated worlds.', 109.00, 10, N'Physical Disc', N'/images/games/Minecraft_PS4.jpg' FROM dbo.Categories WHERE Name = N'Family & Co-op';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Minecraft', 'PS5', N'Gather resources, build structures and survive in vast generated worlds.', 119.00, 10, N'Physical Disc', N'/images/games/Minecraft_PS5.jpg' FROM dbo.Categories WHERE Name = N'Family & Co-op';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Sackboy: A Big Adventure', 'PS4', N'Explore colorful platforming worlds and overcome challenges with friends.', 109.00, 10, N'Physical Disc', N'/images/games/Sackboy_A_Big_Adventure_PS4.jpg' FROM dbo.Categories WHERE Name = N'Family & Co-op';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'Sackboy: A Big Adventure', 'PS5', N'Explore colorful platforming worlds and overcome challenges with friends.', 149.00, 10, N'Physical Disc', N'/images/games/Sackboy_A_Big_Adventure_PS5.jpg' FROM dbo.Categories WHERE Name = N'Family & Co-op';
INSERT INTO dbo.Products (CategoryId, Title, Platform, Description, Price, StockQuantity, ProductFormat, ImageUrl)
SELECT CategoryId, N'It Takes Two', 'PS4', N'Work together to solve creative puzzles and navigate imaginative environments.', 119.00, 10, N'Physical Disc', N'/images/games/It_Takes_Two_PS4.jpg' FROM dbo.Categories WHERE Name = N'Family & Co-op';

COMMIT TRANSACTION;
GO
