using InfoTrack.Application.DTOs;
using InfoTrack.Application.Interfaces;

namespace InfoTrack.Application.Services;

public class SolicitorService : ISolicitorService
{
    private readonly ISolicitorScraper _scraper;

    public SolicitorService(ISolicitorScraper scraper)
    {
        _scraper = scraper;
    }

    public async Task<SearchResultDto> SearchAsync(string location)
    {
        var solicitors = await _scraper.ScrapeAsync(location);
        return new SearchResultDto
        {
            Location = location,
            Solicitors = solicitors,
            TotalFound = solicitors.Count,
            ScrapedAt = DateTime.UtcNow
        };
    }

    public async Task<List<SearchResultDto>> SearchMultipleAsync(List<string> locations)
    {
        var tasks = locations.Select(SearchAsync);
        var results = await Task.WhenAll(tasks);
        return results.ToList();
    }
}
