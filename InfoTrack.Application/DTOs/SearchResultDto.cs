namespace InfoTrack.Application.DTOs;

public class SearchResultDto
{
    public string Location { get; set; } = string.Empty;
    public List<SolicitorDto> Solicitors { get; set; } = new();
    public int TotalFound { get; set; }
    public DateTime ScrapedAt { get; set; } = DateTime.UtcNow;
}
