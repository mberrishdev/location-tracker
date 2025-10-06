using MQTTnet;

namespace LocationTracker.Extensions;

public static class MqttServiceCollectionExtensions
{
    public static WebApplicationBuilder AddMqtt(this WebApplicationBuilder builder)
    {
        var mqttHost = builder.Configuration["Mqtt:Host"];
        var mqttPort = int.TryParse(builder.Configuration["Mqtt:Port"], out var p) ? p : 1883;
        var topic = builder.Configuration["Mqtt:Topic"] ?? "devices/+/location";

        builder.Services.AddSingleton<IMqttClient>(_ =>
        {
            var factory = new MqttClientFactory();
            return factory.CreateMqttClient();
        });

        builder.Services.AddHostedService(sp =>
        {
            var client = sp.GetRequiredService<IMqttClient>();
            var logger = sp.GetRequiredService<ILogger<MqttBackgroundService>>();
            return new MqttBackgroundService(client, sp, mqttHost!, mqttPort, topic, logger);
        });

        return builder;
    }
}