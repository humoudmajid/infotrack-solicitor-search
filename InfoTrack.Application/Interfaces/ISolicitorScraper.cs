using InfoTrack.Application.DTOs;

namespace InfoTrack.Application.Interfaces;

public interface ISolicitorScraper
{
    Task<List<SolicitorDto>> ScrapeAsync(string location);
}
