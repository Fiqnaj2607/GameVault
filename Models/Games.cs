
namespace GameVault_WAF_Project.Models
{
    public class Game
    {
        public int Id { get; set; }

        public string Title { get; set; } = "";

        public string Genre { get; set; } = "";

        public string Platform { get; set; } = "";

        public string Description { get; set; } = "";

        public decimal Price { get; set; }

        public string ImageUrl { get; set; } = "";

        public int StockQuantity { get; set; }

        public string ProductFormat { get; set; } = "Physical Disc";
    }
}
