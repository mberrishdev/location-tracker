using LocationTracker.Services;
using MongoDB.Driver;

namespace LocationTracker.Extensions;

public static class MongoDbServiceCollectionExtensions
{
    public static WebApplicationBuilder AddMongoDb(this WebApplicationBuilder builder)
    {
        var mongoConnectionString = builder.Configuration["MongoDB:ConnectionString"]
                                    ?? throw new InvalidOperationException("MongoDB:ConnectionString is required");

        var mongoClientSettings = MongoClientSettings.FromConnectionString(mongoConnectionString);

        mongoClientSettings.MaxConnectionPoolSize = 100;
        mongoClientSettings.MinConnectionPoolSize = 10;
        mongoClientSettings.ServerSelectionTimeout = TimeSpan.FromSeconds(5);
        mongoClientSettings.ConnectTimeout = TimeSpan.FromSeconds(10);
        mongoClientSettings.SocketTimeout = TimeSpan.FromSeconds(60);
        mongoClientSettings.RetryWrites = true;
        mongoClientSettings.RetryReads = true;

        builder.Services.AddSingleton<IMongoClient>(_ => new MongoClient(mongoClientSettings));

        builder.Services.AddScoped<ILocationService, MongoLocationService>();

        builder.Services.AddHealthChecks()
            .AddMongoDb(sp => sp.GetRequiredService<IMongoClient>(), name: "mongodb");

        return builder;
    }
}