using Baton.Domain;

namespace Baton.Application;

public sealed class CommandDispatcher(INodeLink link, IReadOnlySet<string> grants, TimeSpan timeout)
{
    private PendingCommand? current;

    public void Receive(CommandReply reply) => Volatile.Read(ref current)?.Receive(reply);

    public async Task DispatchAsync(NodeCommand command, Func<CommandReply, Task> notify, CancellationToken disconnected)
    {
        Task Reply(string status) => notify(new CommandReply(command.Id, status));

        if (!grants.Contains(command.Name)) { await Reply("Forbidden"); return; }
        if (!command.IsValid()) { await Reply("Invalid"); return; }

        var pending = new PendingCommand(command.Id);
        if (Interlocked.CompareExchange(ref current, pending, null) != null)
        {
            await Reply("Busy");
            return;
        }

        using var deadline = CancellationTokenSource.CreateLinkedTokenSource(disconnected);
        deadline.CancelAfter(timeout);
        try
        {
            await link.SendAsync(command, deadline.Token);
            var reply = await pending.ReadAsync(deadline.Token);
            await notify(reply);
            if (reply.Status == "Accepted") await notify(await pending.ReadAsync(deadline.Token));
        }
        catch (InvalidDataException) { await Reply("Invalid"); }
        catch (IOException) { await Reply("Unknown"); }
        catch (OperationCanceledException) when (!disconnected.IsCancellationRequested) { await Reply("Unknown"); }
        finally
        {
            Interlocked.Exchange(ref current, null);
        }
    }
}
