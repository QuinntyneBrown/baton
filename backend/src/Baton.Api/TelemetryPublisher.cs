using System.Threading.Channels;
using Baton.Domain;
using Microsoft.AspNetCore.SignalR;

namespace Baton.Api;

public sealed class TelemetryPublisher(Channel<TelemetryFrame> frames, IHubContext<StationHub> hub) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMilliseconds(50));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            if (!frames.Reader.TryRead(out var first)) continue;
            List<TelemetryFrame> batch = [first];
            while (batch.Count < 64 && frames.Reader.TryRead(out var frame))
                batch.Add(frame);
            await hub.Clients.All.SendAsync("Telemetry", batch, stoppingToken);
        }
    }
}
