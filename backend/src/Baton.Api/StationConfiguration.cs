using System.Net;
using Baton.Infrastructure;

namespace Baton.Api;

internal static class StationConfiguration
{
    public static NodeEndpoint Endpoint(IConfiguration station)
    {
        var mtu = station.GetValue("PathMtu", 1500);
        if (!Guid.TryParse(station["Node"], out var node) || node == Guid.Empty ||
            !IPEndPoint.TryParse(station["Listen"] ?? "", out var listen) || listen.Port == 0 ||
            !IPEndPoint.TryParse(station["Peer"] ?? "", out var peer) || peer.Port == 0 ||
            listen.AddressFamily != peer.AddressFamily || mtu is < 576 or > 65535)
            throw new InvalidOperationException("Invalid Station node ID, UDP endpoints or path MTU.");
        return new NodeEndpoint(node, listen, peer, mtu);
    }

    public static CommandSigner Signer(IConfiguration station, byte[] token)
    {
        var name = station["Operator"];
        var key = Secret("BATON_STATION_KEY");
        if (name is not { Length: >= 1 and <= 64 } ||
            !name.All(c => char.IsAsciiLetterOrDigit(c) || c is '_' or '-') || key.SequenceEqual(token))
            throw new InvalidOperationException("Set a valid operator and separate station secrets.");
        return new CommandSigner(name, key);
    }

    public static byte[] Secret(string variable)
    {
        var bytes = new byte[32];
        if (!Convert.TryFromBase64String(Environment.GetEnvironmentVariable(variable) ?? "", bytes, out var size)
            || size != bytes.Length)
            throw new InvalidOperationException($"Set {variable} to a Base64-encoded 32-byte secret.");
        return bytes;
    }
}
