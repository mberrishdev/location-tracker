using LocationTracker.Services;
using Microsoft.AspNetCore.Mvc;

namespace LocationTracker.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LocationsController(ILocationService locationService, ILogger<LocationsController> logger)
    : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAllLocations()
    {
        try
        {
            var locations = await locationService.GetAllLocationsAsync();
            return Ok(locations);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error retrieving all locations");
            return StatusCode(500, "Error retrieving locations");
        }
    }

    [HttpGet("device/{deviceId}/latest")]
    public async Task<IActionResult> GetLatestLocation(string deviceId)
    {
        try
        {
            var location = await locationService.GetLatestLocationByDeviceIdAsync(deviceId);
            if (location == null)
                return NotFound($"No location found for device {deviceId}");

            return Ok(location);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error retrieving latest location for device {DeviceId}", deviceId);
            return StatusCode(500, "Error retrieving location");
        }
    }

    [HttpGet("device/{deviceId}/history")]
    public async Task<IActionResult> GetLocationHistory(string deviceId, [FromQuery] int limit = 100)
    {
        try
        {
            var locations = await locationService.GetLocationHistoryByDeviceIdAsync(deviceId, limit);
            return Ok(locations);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error retrieving location history for device {DeviceId}", deviceId);
            return StatusCode(500, "Error retrieving location history");
        }
    }
}