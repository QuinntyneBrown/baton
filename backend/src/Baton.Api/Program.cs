using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.Channels;
using Baton.Api;
using Baton.Application;
using Baton.Domain;
using Baton.Infrastructure;
using Microsoft.AspNetCore.Http.Connections;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.AddFilter("Microsoft.AspNetCore", LogLevel.Warning);
builder.WebHost.UseUrls(builder.Configuration["urls"] ?? "http://127.0.0.1:5089");
var token = StationConfiguration.Secret("BATON_STATION_TOKEN");
var expected = Encoding.ASCII.GetBytes("Bearer " + Convert.ToBase64String(token));
var station = builder.Configuration.GetSection("Station");
var grants = (station["Commands"] ?? "").Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries)
    .ToHashSet(StringComparer.Ordinal);
var seconds = station.GetValue("TimeoutSeconds", 35);
if (seconds is < 1 or > 86405) throw new InvalidOperationException("Invalid Station timeout.");
builder.Services.AddSingleton(StationConfiguration.Endpoint(station));
builder.Services.AddSingleton(StationConfiguration.Signer(station, token));
builder.Services.AddSingleton<INodeLink, UdpNodeLink>();
builder.Services.AddSingleton(sp => new CommandDispatcher(
    sp.GetRequiredService<INodeLink>(), grants, TimeSpan.FromSeconds(seconds)));
builder.Services.AddSingleton(Channel.CreateBounded<TelemetryFrame>(new BoundedChannelOptions(512)
{
    SingleWriter = true,
    SingleReader = true,
    FullMode = BoundedChannelFullMode.DropOldest
}));
builder.Services.AddHostedService<NodeReceiver>();
builder.Services.AddHostedService<TelemetryPublisher>();
builder.Services.AddSignalR().AddJsonProtocol(options =>
{
    options.PayloadSerializerOptions.AllowDuplicateProperties = false;
    options.PayloadSerializerOptions.UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow;
    options.PayloadSerializerOptions.RespectRequiredConstructorParameters = true;
});

var app = builder.Build();
app.Use(async (context, next) =>
{
    var remote = context.Connection.RemoteIpAddress;
    var header = context.Request.Headers.Authorization.ToString();
    if (remote is null || !IPAddress.IsLoopback(remote) ||
        !CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(header), expected))
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return;
    }
    await next();
});
app.MapHub<StationHub>("/station", options => options.Transports = HttpTransportType.LongPolling);
app.Run();
