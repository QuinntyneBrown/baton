using System.Threading.Channels;
using Baton.Application;
using Baton.Domain;

namespace Baton.Api;

public sealed class NodeReceiver(INodeLink link, Channel<TelemetryFrame> frames, CommandDispatcher commands) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            switch (await link.ReceiveAsync(stoppingToken))
            {
                case TelemetryFrame frame: frames.Writer.TryWrite(frame); break;
                case CommandReply reply: commands.Receive(reply); break;
            }
        }
    }
}
