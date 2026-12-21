using Tutti.Node.Seams;
using System.Net;
using System.Net.Sockets;
using System.Text.Json;
using Microsoft.Extensions.Time.Testing;
using Tutti.Node.Agents;
using Tutti.Node.Clients;
using Tutti.Node.Hosting;
using Tutti.Testing;

// Disposable node with a simulated mesh, secret store, filesystem workspaces and agent.
var root = Directory.CreateTempSubdirectory("baton-worker-").FullName;
try
{
    using var listener = new TcpListener(IPAddress.Loopback, 0);
    listener.Start();
    var port = ((IPEndPoint)listener.LocalEndpoint).Port;
    listener.Stop();
    await using var node = NodeApp.Build(
        [$"--Tutti:Web:Port={port}", $"--Tutti:Data:Directory={root}", $"--Tutti:Web:Root={root}/web"],
        builder => {
            builder.Services.AddTuttiFakes();
            builder.Logging.ClearProviders();
        });
    File.WriteAllText(Path.Combine(root, "claude"), "");
    node.Services.GetRequiredService<FakeEnvironment>().Variables["PATH"] = root;
    await node.StartAsync();
    await node.Services.GetRequiredService<AgentRegistry>().ProbeAllAsync(CancellationToken.None);
    node.Services.GetRequiredService<FakeAgentRunner>().Streaming = async (request, write, ct) => {
        await write("Working");
        await Task.Delay(1500, ct);
        if (request.Arguments.Any(arg => arg.Contains("Write exactly one JSON value")))
            await File.WriteAllTextAsync(request.Environment!["TUTTI_OUTPUT_FILE"]!, """{"answer":42}""", ct);
        await write("done");
        return new AgentRunResult(0, false);
    };
    var tokens = node.Services.GetRequiredService<ClientTokenStore>();
    var clock = node.Services.GetRequiredService<FakeTimeProvider>();
    var stop = Task.Run(Console.ReadLine);
    // Only the parent test process reads this pipe. Never emit credentials to a terminal.
    if (!Console.IsOutputRedirected || !Console.IsInputRedirected) throw new InvalidOperationException("Use the browser fixture");
    string Create(string name) => tokens.Create(name, ["https://baton.local"]).Secret ?? throw new InvalidOperationException();
    Console.WriteLine(JsonSerializer.Serialize(new {port, a = Create("Studio A"), b = Create("Studio B")}));
    while (!stop.IsCompleted)
    {
        clock.Advance(TimeSpan.FromMilliseconds(100));
        await Task.Delay(100);
    }
    using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(3));
    var shutdown = node.StopAsync(timeout.Token);
    while (!shutdown.IsCompleted)
    {
        clock.Advance(TimeSpan.FromMilliseconds(100));
        await Task.Delay(10);
    }
    await shutdown;
}
finally
{
    Directory.Delete(root, true);
}
