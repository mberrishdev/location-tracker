using LocationTracker.Models;
using MongoDB.Driver;

namespace LocationTracker.Services;

public class MongoLocationService : ILocationService
{
    private readonly IMongoCollection<DeviceLocation> _locations;
    private readonly ILogger<MongoLocationService> _logger;

    public MongoLocationService(IMongoClient mongoClient, IConfiguration configuration, ILogger<MongoLocationService> logger)
    {
        var databaseName = configuration["MongoDB:DatabaseName"] ?? "LocationTrackerDB";
        var collectionName = configuration["MongoDB:CollectionName"] ?? "Locations";

        var database = mongoClient.GetDatabase(databaseName);
        _locations = database.GetCollection<DeviceLocation>(collectionName);
        _logger = logger;

        CreateIndexes();
    }

    private void CreateIndexes()
    {
        var deviceIdIndex = Builders<DeviceLocation>.IndexKeys.Ascending(x => x.DeviceId);
        var timestampIndex = Builders<DeviceLocation>.IndexKeys.Descending(x => x.Timestamp);
        var compoundIndex = Builders<DeviceLocation>.IndexKeys
            .Ascending(x => x.DeviceId)
            .Descending(x => x.Timestamp);

        _locations.Indexes.CreateOne(new CreateIndexModel<DeviceLocation>(deviceIdIndex));
        _locations.Indexes.CreateOne(new CreateIndexModel<DeviceLocation>(timestampIndex));
        _locations.Indexes.CreateOne(new CreateIndexModel<DeviceLocation>(compoundIndex));
    }

    public async Task SaveLocationAsync(DeviceLocation location)
    {
        try
        {
            await _locations.InsertOneAsync(location);
            _logger.LogInformation("Saved location for device {DeviceId} at {Timestamp}",
                location.DeviceId, location.Timestamp);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error saving location for device {DeviceId}", location.DeviceId);
            throw;
        }
    }

    public async Task<List<DeviceLocation>> GetAllLocationsAsync()
    {
        return await _locations.Find(_ => true).ToListAsync();
    }

    public async Task<DeviceLocation?> GetLatestLocationByDeviceIdAsync(string deviceId)
    {
        return await _locations
            .Find(x => x.DeviceId == deviceId)
            .SortByDescending(x => x.Timestamp)
            .FirstOrDefaultAsync();
    }

    public async Task<List<DeviceLocation>> GetLocationHistoryByDeviceIdAsync(string deviceId, int limit = 100)
    {
        return await _locations
            .Find(x => x.DeviceId == deviceId)
            .SortByDescending(x => x.Timestamp)
            .Limit(limit)
            .ToListAsync();
    }
}
