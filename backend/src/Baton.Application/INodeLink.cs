using Baton.Domain;

namespace Baton.Application;

public interface INodeLink
{
    Task<NodeMessage> ReceiveAsync(CancellationToken stopping);
    Task SendAsync(NodeCommand command, CancellationToken cancellation);
}
