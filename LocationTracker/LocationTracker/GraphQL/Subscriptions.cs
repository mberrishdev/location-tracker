using LocationTracker.Models;

namespace LocationTracker.GraphQL;

public class Subscription
{
    [Subscribe]
    [Topic("LocationUpdated")]
    public DeviceLocation OnLocationUpdated([EventMessage] DeviceLocation location)
    {
        return location;
    }

    [Subscribe]
    [Topic("LocationUpdated_{deviceId}")]
    public DeviceLocation OnDeviceLocationUpdated(
        string deviceId,
        [EventMessage] DeviceLocation location)
    {
        return location;
    }
}