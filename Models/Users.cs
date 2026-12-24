using System.ComponentModel.DataAnnotations;

namespace GameVault_WAF_Project.Models
{
    public class User
    {
        public int UserId { get; set; }

        public string Name { get; set; } = "";

        public string Email { get; set; } = "";

        public string PasswordHash { get; set; } = "";

        public string Role { get; set; } = "Customer";
    }
}