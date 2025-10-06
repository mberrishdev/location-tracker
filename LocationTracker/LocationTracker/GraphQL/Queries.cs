using LocationTracker.Models;
using LocationTracker.Services;

namespace LocationTracker.GraphQL;

public class Query
{
    public async Task<List<DeviceLocation>> GetLocations([Service] ILocationService locationService)
    {
        return await locationService.GetAllLocationsAsync();
    }

    public async Task<DeviceLocation?> GetDeviceLatestLocation(
        string deviceId,
        [Service] ILocationService locationService)
    {
        return await locationService.GetLatestLocationByDeviceIdAsync(deviceId);
    }

    public async Task<List<DeviceLocation>> GetDeviceLocationHistory(
        string deviceId,
        int limit,
        [Service] ILocationService locationService)
    {
        return await locationService.GetLocationHistoryByDeviceIdAsync(deviceId, limit);
    }

    public async Task<List<string>> GetDeviceIds([Service] ILocationService locationService)
    {
        var locations = await locationService.GetAllLocationsAsync();
        return locations.Select(l => l.DeviceId).Distinct().ToList();
    }
}