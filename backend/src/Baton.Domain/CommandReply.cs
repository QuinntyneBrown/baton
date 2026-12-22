namespace Baton.Domain;

public sealed record CommandReply(Guid Id, string Status) : NodeMessage
{
    public bool IsNodeStatus => Status is "Accepted" or "Completed" or "Failed" or "Cancelled" or "TimedOut"
        or "Invalid" or "Unauthorized" or "Expired" or "Unavailable" or "Duplicate" or "Forbidden" or "Busy";
}
