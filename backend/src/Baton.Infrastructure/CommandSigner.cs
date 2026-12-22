using System.Security.Cryptography;
using System.Text;
using Baton.Domain;
using Tutti.Station.Messages;

namespace Baton.Infrastructure;

public sealed class CommandSigner(string operatorName, byte[] key)
{
    public CommandPacket Sign(NodeCommand command, Guid node, int sequence, long utcMs)
    {
        // The generated codec writes Parameters.GetRawText() verbatim.
        var text = FormattableString.Invariant($"tutti-command-v1\n{node}\n{sequence}\n{utcMs}\n{operatorName}\n{command.Id}\n{command.Name}\n{command.Parameters.GetRawText()}");
        var mac = Convert.ToBase64String(HMACSHA256.HashData(key, Encoding.UTF8.GetBytes(text)));
        var message = new CommandMessage(operatorName, command.Id.ToString(), command.Name, command.Parameters, mac);
        return new CommandPacket(sequence, utcMs, node, message);
    }
}
