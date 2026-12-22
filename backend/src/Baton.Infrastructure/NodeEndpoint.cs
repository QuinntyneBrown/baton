using System.Net;

namespace Baton.Infrastructure;

public sealed record NodeEndpoint(Guid Node, IPEndPoint Listen, IPEndPoint Peer, int PathMtu);
