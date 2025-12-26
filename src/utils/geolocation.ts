import { LocationData, GPSSpoofingWarning } from '@/types';

/**
 * Get current GPS position using browser Geolocation API
 */
export const getCurrentPosition = (): Promise<LocationData> => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by this browser'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const locationData: LocationData = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: position.timestamp,
                };
                resolve(locationData);
            },
            (error) => {
                let errorMessage = 'Failed to get location';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Location permission denied';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Location information unavailable';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'Location request timeout';
                        break;
                }
                reject(new Error(errorMessage));
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    });
};

/**
 * Watch position for continuous updates
 */
export const watchPosition = (
    onSuccess: (location: LocationData) => void,
    onError: (error: Error) => void
): number => {
    if (!navigator.geolocation) {
        onError(new Error('Geolocation is not supported'));
        return -1;
    }

    return navigator.geolocation.watchPosition(
        (position) => {
            const locationData: LocationData = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                timestamp: position.timestamp,
            };
            onSuccess(locationData);
        },
        (error) => {
            onError(new Error(`Geolocation error: ${error.message}`));
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
        }
    );
};

/**
 * Clear position watch
 */
export const clearWatch = (watchId: number): void => {
    if (navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
    }
};

/**
 * Basic GPS spoofing detection
 * Checks for suspicious patterns in location data
 */
export const detectGPSSpoofing = (
    location: LocationData,
    previousLocation?: LocationData
): GPSSpoofingWarning => {
    const warnings: string[] = [];
    let confidence = 0;

    // Check accuracy (spoofed locations often have perfect accuracy)
    if (location.accuracy < 5) {
        warnings.push('Unusually high accuracy (possible spoofing)');
        confidence += 0.3;
    }

    // Check if accuracy is exactly 0 (highly suspicious)
    if (location.accuracy === 0) {
        warnings.push('Perfect accuracy detected (highly suspicious)');
        confidence += 0.5;
    }

    // If we have a previous location, check for impossible movement
    if (previousLocation) {
        const timeDiff = (location.timestamp - previousLocation.timestamp) / 1000; // seconds
        const distance = calculateDistance(
            previousLocation.latitude,
            previousLocation.longitude,
            location.latitude,
            location.longitude
        );

        // Calculate speed in km/h
        const speed = (distance / timeDiff) * 3600;

        // If speed is over 500 km/h, it's likely spoofed (unless in a plane)
        if (speed > 500) {
            warnings.push(`Impossible movement speed detected: ${speed.toFixed(0)} km/h`);
            confidence += 0.4;
        }
    }

    return {
        isSuspicious: confidence > 0.5,
        reason: warnings.join('; '),
        confidence: Math.min(confidence, 1),
    };
};

/**
 * Calculate distance between two GPS coordinates (Haversine formula)
 * Returns distance in kilometers
 */
export const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance;
};

/**
 * Convert degrees to radians
 */
const toRadians = (degrees: number): number => {
    return degrees * (Math.PI / 180);
};

/**
 * Format coordinates for display
 */
export const formatCoordinates = (location: LocationData): string => {
    const lat = location.latitude.toFixed(6);
    const lon = location.longitude.toFixed(6);
    return `${lat}, ${lon}`;
};

/**
 * Check if location is within a geofence (office location)
 * Returns distance from center point in meters
 */
export const checkGeofence = (
    currentLocation: LocationData,
    centerLat: number,
    centerLon: number,
    radiusMeters: number
): { isInside: boolean; distance: number } => {
    const distance = calculateDistance(
        currentLocation.latitude,
        currentLocation.longitude,
        centerLat,
        centerLon
    ) * 1000; // Convert to meters

    return {
        isInside: distance <= radiusMeters,
        distance,
    };
};
