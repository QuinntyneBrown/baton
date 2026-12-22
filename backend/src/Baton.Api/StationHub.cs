using Baton.Application;
using Baton.Domain;
using Microsoft.AspNetCore.SignalR;
using Tutti.Station.Messages;

namespace Baton.Api;

public sealed class StationHub(CommandDispatcher dispatcher) : Hub
{
    public Task Command(CommandMessage request)
    {
        if (request == null || !Guid.TryParseExact(request.Id, "D", out var id) || id == Guid.Empty)
            throw new HubException("Invalid request ID.");

        Task Notify(CommandReply reply) => Clients.Caller.SendAsync("CommandResponse",
            new CommandResponseMessage(reply.Id.ToString(), reply.Status), Context.ConnectionAborted);

        if (request.Operator != "" || request.Mac != "" || string.IsNullOrEmpty(request.Command))
            return Notify(new CommandReply(id, "Invalid"));

        return dispatcher.DispatchAsync(new NodeCommand(id, request.Command, request.Parameters),
            Notify, Context.ConnectionAborted);
    }
}
