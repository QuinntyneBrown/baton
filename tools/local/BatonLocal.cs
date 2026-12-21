#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false
using System.Net;
using System.Security.Cryptography.X509Certificates;

var builder = WebApplication.CreateBuilder(new WebApplicationOptions {
    ContentRootPath = AppContext.BaseDirectory,
    WebRootPath = args.Length == 2 ? args[1] : "wwwroot"
});
using var store = new X509Store(StoreName.My, StoreLocation.CurrentUser);
store.Open(OpenFlags.ReadOnly);
var certificate = store.Certificates.Find(X509FindType.FindByThumbprint, args[0], false)
    .Single(c => c.HasPrivateKey && c.MatchesHostname("baton.local"));
builder.WebHost.ConfigureKestrel(server =>
    server.Listen(IPAddress.Parse("127.0.0.3"), 443, endpoint => endpoint.UseHttps(certificate)));
var app = builder.Build();
app.Use(async (context, next) => {
    if (context.Request.Host.Host != "baton.local") {
        context.Response.StatusCode = 400;
        return;
    }
    context.Response.Headers.CacheControl = "no-store";
    context.Response.Headers["Referrer-Policy"] = "no-referrer";
    context.Response.Headers.ContentSecurityPolicy = "default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src https:; frame-ancestors 'none'; base-uri 'self'; form-action 'none'";
    await next();
});
app.UseStaticFiles();
app.MapFallbackToFile("index.html");
app.Run();
