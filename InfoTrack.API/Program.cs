using InfoTrack.Application.Interfaces;
using InfoTrack.Application.Services;
using InfoTrack.Scraper;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddHttpClient();

// Register services with interfaces — loose coupling
builder.Services.AddScoped<ISolicitorScraper, SolicitorScraper>();
builder.Services.AddScoped<ISolicitorService, SolicitorService>();

// CORS — allow frontend to call the API
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AllowAll");
app.UseHttpsRedirection();
app.MapControllers();

app.Run();
