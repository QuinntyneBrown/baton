using System.Net.Sockets;
using System.Text.Json;
using Baton.Application;
using Baton.Domain;
using Tutti.Station.Messages;

namespace Baton.Infrastructure;

public sealed class UdpNodeLink : INodeLink, IDisposable
{
    private readonly NodeEndpoint endpoint;
    private readonly CommandSigner signer;
    private readonly UdpClient socket;
    private int nextSequence;

    public UdpNodeLink(NodeEndpoint endpoint, CommandSigner signer)
    {
        this.endpoint = endpoint;
        this.signer = signer;
        socket = new UdpClient(endpoint.Listen);
        // Restrict incoming datagrams to the configured IP and port, including replies.
        socket.Connect(endpoint.Peer);
    }

    public async Task SendAsync(NodeCommand command, CancellationToken cancellation)
    {
        var packet = signer.Sign(command, endpoint.Node, nextSequence, DateTimeOffset.UtcNow.ToUnixTimeMilliseconds());
        var bytes = CcsdsCodec.Serialize(packet, endpoint.PathMtu);
        nextSequence = (nextSequence + 1) & 0x3fff;
        try { await socket.SendAsync(bytes, cancellation); }
        catch (SocketException ex) { throw new IOException("Command delivery failed.", ex); }
    }

    public async Task<NodeMessage> ReceiveAsync(CancellationToken stopping)
    {
        while (true)
        {
            stopping.ThrowIfCancellationRequested();
            try
            {
                var packet = await socket.ReceiveAsync(stopping);
                var (apid, sequence, utcMs, node, body) =
                    CcsdsCodec.DeserializeEnvelope(packet.Buffer, endpoint.PathMtu);
                if (node != endpoint.Node) continue;
                if (apid == 22)
                {
                    if (CcsdsCodec.Deserialize(packet.Buffer, endpoint.PathMtu) is CommandResponsePacket reply &&
                        Guid.TryParseExact(reply.Body.Id, "D", out var id))
                        return new CommandReply(id, reply.Body.Status);
                    continue;
                }
                var frame = new TelemetryFrame(node, apid, sequence, utcMs, body);
                if (!frame.IsValid()) continue;
                // JsonElement decodes escaped strings lazily. Reject a bad nested value before
                // it can invalidate an entire SignalR batch, leaving room for the hub envelope.
                using var check = new Utf8JsonWriter(Stream.Null, new JsonWriterOptions { MaxDepth = 56 });
                body.WriteTo(check);
                return frame;
            }
            catch (SocketException)
            {
                await Task.Delay(50, stopping);
            }
            catch (Exception ex) when (ex is InvalidDataException or InvalidOperationException or JsonException or FormatException)
            {
                // A bad datagram or a field of the wrong JSON type affects only this packet.
            }
        }
    }

    public void Dispose() => socket.Dispose();
}
