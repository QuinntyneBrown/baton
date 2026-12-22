using System.Text.Json;

namespace Baton.Domain;

public sealed record TelemetryFrame(Guid Node, int Apid, int Sequence, long UtcMs, JsonElement Body) : NodeMessage
{
    public bool IsValid()
    {
        if (Apid == 21)
            return Body.TryGetProperty("eventId", out var id) && id.TryGetGuid(out var eventId) && eventId != Guid.Empty
                && Body.TryGetProperty("nodeId", out var source) && source.TryGetGuid(out var node) && node == Node
                && Body.TryGetProperty("eventType", out var kind)
                && kind.GetString() is "JobFailed" or "NodeFailed" or "NetworkFailed" or "CommandFailed";

        if (Apid is < 1 or > 20 || !Number("cycle") || !Number("capturedMs") ||
            !Body.TryGetProperty("stale", out var stale) || stale.ValueKind is not (JsonValueKind.True or JsonValueKind.False) ||
            !Body.TryGetProperty("data", out var data)) return false;

        return data.ValueKind switch
        {
            JsonValueKind.Null => stale.GetBoolean() && Null("sampledMs") && Null("ageMs"),
            JsonValueKind.Object => Number("sampledMs") && Number("ageMs"),
            _ => false
        };
    }

    private bool Number(string name) => Body.TryGetProperty(name, out var value) && value.TryGetInt64(out _);
    private bool Null(string name) => Body.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.Null;
}
