using System.Text.RegularExpressions;
using InfoTrack.Application.DTOs;
using InfoTrack.Application.Interfaces;

namespace InfoTrack.Scraper;

public class SolicitorScraper : ISolicitorScraper
{
    private readonly HttpClient _httpClient;
    private const string BaseUrl = "https://www.solicitors.com";

    public SolicitorScraper(HttpClient httpClient)
    {
        _httpClient = httpClient;
        _httpClient.DefaultRequestHeaders.UserAgent.ParseAdd(
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36"
        );
    }

    public async Task<List<SolicitorDto>> ScrapeAsync(string location)
    {
        var slug = location.ToLower().Replace(" ", "-");
        var url = $"{BaseUrl}/{slug}-solicitors.html";
        
        try
        {
            var html = await _httpClient.GetStringAsync(url);
            return ParseSolicitors(html, location);
        }
        catch
        {
            return new List<SolicitorDto>();
        }
    }

private List<SolicitorDto> ParseSolicitors(string html, string location)
{
    var solicitors = new List<SolicitorDto>();

    // Split by result-item divs
    var delimiter = "<div class=\"result-item\">";
    var parts = html.Split(delimiter, StringSplitOptions.RemoveEmptyEntries);



    // Skip first part — it's content before first result
    for (int i = 1; i < parts.Length; i++)
    {
        var block = parts[i];

        // Name
        var nameMatch = Regex.Match(block, 
            @"<span class=""h2"">([^<]+)", 
            RegexOptions.IgnoreCase);
        
        // Phone
        var phoneMatch = Regex.Match(block, 
            @"href=""tel:([^""]+)""", 
            RegexOptions.IgnoreCase);
        
        // Address
        var addressMatch = Regex.Match(block, 
            @"<address>([^<]+)</address>", 
            RegexOptions.IgnoreCase);
        
        // Website
        var websiteMatch = Regex.Match(block, 
            @"<a target=""_blank"" href=""([^""]+)""", 
            RegexOptions.IgnoreCase);
        
        // Review count
        var reviewMatch = Regex.Match(block, 
            @"\((\d+)\)", 
            RegexOptions.IgnoreCase);

        var name = nameMatch.Groups[1].Value.Trim();
        
        if (!string.IsNullOrEmpty(name))
        {
            int.TryParse(reviewMatch.Groups[1].Value, out var reviewCount);
            
            solicitors.Add(new SolicitorDto
            {
                Name = name,
                Location = location,
                Phone = phoneMatch.Groups[1].Value.Trim(),
                Address = addressMatch.Groups[1].Value.Trim(),
                Website = websiteMatch.Groups[1].Value.Trim(),
                ReviewCount = reviewCount
            });
        }
    }

    return solicitors;
}

}
