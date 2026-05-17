using InfoTrack.Application.DTOs;
using InfoTrack.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace InfoTrack.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SolicitorController : ControllerBase
{
    private readonly ISolicitorService _service;

    public SolicitorController(ISolicitorService service)
    {
        _service = service;
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string location)
    {
        if (string.IsNullOrWhiteSpace(location))
            return BadRequest("Location is required.");

        var result = await _service.SearchAsync(location);
        return Ok(result);
    }

    [HttpPost("search/multiple")]
    public async Task<IActionResult> SearchMultiple([FromBody] List<string> locations)
    {
        if (locations == null || locations.Count == 0)
            return BadRequest("At least one location is required.");

        var results = await _service.SearchMultipleAsync(locations);
        return Ok(results);
    }
}
