using GameVault_WAF_Project.Models;

namespace GameVault_WAF_Project.Services;

// Decides which games match what someone typed. Used by the Store page and the header search.
// It ignores capitals, spaces and symbols ("spiderman" finds "Spider-Man"), and understands
// short names ("gta 5", "rdr2") by using the first letter of each word.
public static class GameSearch
{
    private static readonly Dictionary<string, string> RomanNumbers = new()
    {
        ["ii"] = "2", ["iii"] = "3", ["iv"] = "4", ["v"] = "5", ["vi"] = "6"
    };

    public static List<Game> Find(IEnumerable<Game> games, string? typed)
    {
        var text = string.Concat(Words(typed));
        if (text == "") return [];
        return games.Where(g => Matches(g.Title, text))
                    .OrderByDescending(g => string.Concat(Words(g.Title)).StartsWith(text))   // best matches first
                    .ThenBy(g => g.Title).ThenBy(g => g.Platform)
                    .ToList();
    }

    private static bool Matches(string title, string text)
    {
        var words = Words(title);
        var withNumbers = words.Select(w => RomanNumbers.GetValueOrDefault(w, w)).ToList();   // "V" also counts as "5"
        return new[] { words, withNumbers }.Any(w =>
            string.Concat(w).Contains(text) || (text.Length > 1 && ShortName(w).StartsWith(text)));
    }

    // "red dead redemption 2" becomes "rdr2"
    private static string ShortName(List<string> words) =>
        string.Concat(words.Select(w => w.All(char.IsDigit) ? w : w[..1]));

    private static List<string> Words(string? text) =>
        new string((text ?? "").ToLowerInvariant().Select(c => char.IsLetterOrDigit(c) ? c : ' ').ToArray())
            .Split(' ', StringSplitOptions.RemoveEmptyEntries).ToList();
}
