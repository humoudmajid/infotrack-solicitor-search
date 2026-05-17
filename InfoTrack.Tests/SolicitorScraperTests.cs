using InfoTrack.Scraper;
using NUnit.Framework;
using System.Net;
using System.Net.Http;
using Moq;

namespace InfoTrack.Tests;

[TestFixture]
public class SolicitorScraperTests
{
    [Test]
    public async Task ScrapeAsync_ReturnsEmptyList_WhenPageReturns404()
    {
        var handler = new MockHttpMessageHandler(HttpStatusCode.NotFound, "");
        var httpClient = new HttpClient(handler);
        var scraper = new SolicitorScraper(httpClient);

        var result = await scraper.ScrapeAsync("InvalidLocation");

        Assert.That(result, Is.Empty);
    }

    [Test]
    public async Task ScrapeAsync_ReturnsEmptyList_WhenNoResultItems()
    {
        var html = "<html><body><p>No results found</p></body></html>";
        var handler = new MockHttpMessageHandler(HttpStatusCode.OK, html);
        var httpClient = new HttpClient(handler);
        var scraper = new SolicitorScraper(httpClient);

        var result = await scraper.ScrapeAsync("London");

        Assert.That(result, Is.Empty);
    }

    [Test]
    public async Task ScrapeAsync_ReturnsSolicitors_WhenResultItemsFound()
    {
        var html = @"
            <html><body>
            <div class=""result-item"">
                <span class=""h2"">Test Solicitors</span>
                <a rel=""noindex"" href=""tel:02071234567"">020 123 4567</a>
                <address>123 Test Street, London EC1A 1BB</address>
                <a target=""_blank"" href=""http://www.testsolicitors.co.uk"" rel=""nofollow"">Website</a>
                (42)
            </div>
            </body></html>";

        var handler = new MockHttpMessageHandler(HttpStatusCode.OK, html);
        var httpClient = new HttpClient(handler);
        var scraper = new SolicitorScraper(httpClient);

        var result = await scraper.ScrapeAsync("London");

        Assert.That(result, Has.Count.EqualTo(1));
        Assert.That(result[0].Name, Is.EqualTo("Test Solicitors"));
        Assert.That(result[0].Phone, Is.EqualTo("02071234567"));
        Assert.That(result[0].Address, Is.EqualTo("123 Test Street, London EC1A 1BB"));
        Assert.That(result[0].ReviewCount, Is.EqualTo(42));
    }
}

public class MockHttpMessageHandler : HttpMessageHandler
{
    private readonly HttpStatusCode _statusCode;
    private readonly string _content;

    public MockHttpMessageHandler(HttpStatusCode statusCode, string content)
    {
        _statusCode = statusCode;
        _content = content;
    }

    protected override Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request,
        CancellationToken cancellationToken)
    {
        return Task.FromResult(new HttpResponseMessage
        {
            StatusCode = _statusCode,
            Content = new StringContent(_content)
        });
    }
}
