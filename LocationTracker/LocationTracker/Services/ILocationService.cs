using LocationTracker.Models;

namespace LocationTracker.Services;

public interface ILocationService
{
    Task SaveLocationAsync(DeviceLocation location);
    Task<List<DeviceLocation>> GetAllLocationsAsync();
    Task<DeviceLocation?> GetLatestLocationByDeviceIdAsync(string deviceId);
    Task<List<DeviceLocation>> GetLocationHistoryByDeviceIdAsync(string deviceId, int limit = 100);
}
