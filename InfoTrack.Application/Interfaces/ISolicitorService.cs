using InfoTrack.Application.DTOs;

namespace InfoTrack.Application.Interfaces;

public interface ISolicitorService
{
    Task<SearchResultDto> SearchAsync(string location);
    Task<List<SearchResultDto>> SearchMultipleAsync(List<string> locations);
}
