using System.Text.Json;

namespace Baton.Domain;

public sealed record NodeCommand(Guid Id, string Name, JsonElement Parameters)
{
    public bool IsValid()
    {
        if (Id == Guid.Empty || Parameters.ValueKind != JsonValueKind.Object) return false;
        int count = Parameters.GetPropertyCount();
        return Name switch
        {
            "StopNode" or "StartNode" or "ProbeAgents" => count == 0,
            "CreateFactory" => count == 1 && Text(Parameters, "name"),
            "Connect" or "RotateSecret" => count == 1 && Identifier("networkId"),
            "Disconnect" => count == 2 && Identifier("networkId") && Parameters.TryGetProperty("mode", out var mode)
                && mode.ValueKind == JsonValueKind.String && mode.GetString() is "Requeue" or "Cancel",
            "CancelJob" or "PickUpJob" or "RetryJob" or "RetryCallback" => count == 1 && Identifier("jobId"),
            "UpdateSettings" => count == 1 && Parameters.TryGetProperty("settings", out var settings)
                && settings.ValueKind == JsonValueKind.Object && settings.GetPropertyCount() > 0,
            "SubmitJob" => count == 1 && Parameters.TryGetProperty("draft", out var draft)
                && draft.ValueKind == JsonValueKind.Object && !draft.TryGetProperty("callback", out _)
                && Text(draft, "kind") && Text(draft, "title") && Text(draft, "prompt"),
            _ => false
        };
    }

    private bool Identifier(string field) => Parameters.TryGetProperty(field, out var value) &&
        value.ValueKind == JsonValueKind.String && value.TryGetGuid(out var id) && id != Guid.Empty;

    private static bool Text(JsonElement body, string field) => body.TryGetProperty(field, out var value) &&
        value.ValueKind == JsonValueKind.String && !string.IsNullOrWhiteSpace(value.GetString());
}
