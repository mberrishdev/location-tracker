using System.Text.Json;
using HotChocolate.Subscriptions;
using LocationTracker.Models;
using LocationTracker.Services;
using MQTTnet;

namespace LocationTracker;

public sealed class MqttBackgroundService(
    IMqttClient client,
    IServiceProvider serviceProvider,
    string host,
    int port,
    string topic,
    ILogger<MqttBackgroundService> logger)
    : IHostedService
{
    public async Task StartAsync(CancellationToken cancellationToken)
    {
        client.ApplicationMessageReceivedAsync += async e =>
        {
            var payload = e.ApplicationMessage.ConvertPayloadToString();
            logger.LogInformation("MQTT message: {Topic} => {Payload}", e.ApplicationMessage.Topic, payload);

            try
            {
                var topicParts = e.ApplicationMessage.Topic.Split('/');
                if (topicParts.Length >= 3 && topicParts[0] == "devices")
                {
                    var deviceId = topicParts[1];

                    var options = new JsonSerializerOptions
                    {
                        PropertyNameCaseInsensitive = true
                    };
                    var locationData = JsonSerializer.Deserialize<LocationData>(payload, options);
                    if (locationData != null)
                    {
                        var deviceLocation = new DeviceLocation
                        {
                            DeviceId = deviceId,
                            Latitude = locationData.latitude,
                            Longitude = locationData.longitude,
                            Timestamp = locationData.timestamp,
                            ReceivedAt = DateTime.UtcNow
                        };

                        logger.LogInformation("Parsed location for device {DeviceId}: Lat={Latitude}, Lng={Longitude}",
                            deviceId, deviceLocation.Latitude, deviceLocation.Longitude);

                        using var scope = serviceProvider.CreateScope();
                        var locationService = scope.ServiceProvider.GetRequiredService<ILocationService>();
                        await locationService.SaveLocationAsync(deviceLocation);

                        var eventSender = scope.ServiceProvider.GetRequiredService<ITopicEventSender>();
                        await eventSender.SendAsync("LocationUpdated", deviceLocation, cancellationToken);
                        await eventSender.SendAsync($"LocationUpdated_{deviceId}", deviceLocation, cancellationToken);

                        logger.LogInformation("GraphQL subscription triggered for device {DeviceId}", deviceId);
                    }
                }
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Error processing MQTT message from topic {Topic}", e.ApplicationMessage.Topic);
            }
        };

        var opts = new MqttClientOptionsBuilder()
            .WithTcpServer(host, port)
            .WithClientId("tracker-api")
            .WithCleanSession()
            .Build();

        await client.ConnectAsync(opts, cancellationToken);
        await client.SubscribeAsync(new MqttTopicFilterBuilder().WithTopic(topic).WithAtLeastOnceQoS().Build(),
            cancellationToken: cancellationToken);
        logger.LogInformation("Connected to MQTT {Host}:{Port}, subscribed {Topic}", host, port, topic);
    }

    public async Task StopAsync(CancellationToken cancellationToken)
    {
        if (client.IsConnected)
            await client.DisconnectAsync(cancellationToken: cancellationToken);
    }
}

public record LocationData(double latitude, double longitude, DateTime timestamp);