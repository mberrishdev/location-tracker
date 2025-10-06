export const GET_LOCATIONS = `
  query GetLocations {
    locations {
      id
      deviceId
      latitude
      longitude
      timestamp
      receivedAt
    }
  }
`;

export const GET_DEVICE_LATEST_LOCATION = `
  query GetDeviceLatestLocation($deviceId: String!) {
    deviceLatestLocation(deviceId: $deviceId) {
      id
      deviceId
      latitude
      longitude
      timestamp
      receivedAt
    }
  }
`;

export const GET_DEVICE_IDS = `
  query GetDeviceIds {
    deviceIds
  }
`;

export const LOCATION_UPDATED_SUBSCRIPTION = `
  subscription OnLocationUpdated {
    onLocationUpdated {
      id
      deviceId
      latitude
      longitude
      timestamp
      receivedAt
    }
  }
`;
