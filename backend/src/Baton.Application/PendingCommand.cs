using System.Threading.Channels;
using Baton.Domain;

namespace Baton.Application;

internal sealed class PendingCommand(Guid id)
{
    // Tutti can deliver admission and completion before the invocation resumes.
    private readonly Channel<CommandReply> replies = Channel.CreateBounded<CommandReply>(2);
    private bool accepted;

    public ValueTask<CommandReply> ReadAsync(CancellationToken cancellation) =>
        replies.Reader.ReadAsync(cancellation);

    public void Receive(CommandReply reply)
    {
        if (reply.Id != id || !reply.IsNodeStatus) return;
        if (reply.Status == "Accepted")
        {
            if (accepted) return;
            accepted = true;
        }
        replies.Writer.TryWrite(reply);
        if (reply.Status != "Accepted") replies.Writer.TryComplete();
    }
}
