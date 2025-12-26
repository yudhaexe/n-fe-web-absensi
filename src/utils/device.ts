import { DeviceInfo } from '@/types';

/**
 * Get comprehensive device information
 */
export const getDeviceInfo = (): DeviceInfo => {
    const userAgent = navigator.userAgent;
    const platform = navigator.platform;

    return {
        userAgent,
        browser: getBrowserInfo(),
        os: getOSInfo(),
        platform,
        screenResolution: `${window.screen.width}x${window.screen.height}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: navigator.language,
        fingerprint: generateFingerprint(),
    };
};

/**
 * Detect browser name and version
 */
const getBrowserInfo = (): string => {
    const userAgent = navigator.userAgent;
    let browser = 'Unknown';

    if (userAgent.includes('Firefox/')) {
        const version = userAgent.match(/Firefox\/(\d+\.\d+)/)?.[1];
        browser = `Firefox ${version}`;
    } else if (userAgent.includes('Edg/')) {
        const version = userAgent.match(/Edg\/(\d+\.\d+)/)?.[1];
        browser = `Edge ${version}`;
    } else if (userAgent.includes('Chrome/') && !userAgent.includes('Edg/')) {
        const version = userAgent.match(/Chrome\/(\d+\.\d+)/)?.[1];
        browser = `Chrome ${version}`;
    } else if (userAgent.includes('Safari/') && !userAgent.includes('Chrome/')) {
        const version = userAgent.match(/Version\/(\d+\.\d+)/)?.[1];
        browser = `Safari ${version}`;
    } else if (userAgent.includes('Opera/') || userAgent.includes('OPR/')) {
        const version = userAgent.match(/(?:Opera|OPR)\/(\d+\.\d+)/)?.[1];
        browser = `Opera ${version}`;
    }

    return browser;
};

/**
 * Detect operating system
 */
const getOSInfo = (): string => {
    const userAgent = navigator.userAgent;
    const platform = navigator.platform;
    let os = 'Unknown';

    if (userAgent.includes('Win')) {
        os = 'Windows';
        if (userAgent.includes('Windows NT 10.0')) os = 'Windows 10/11';
        else if (userAgent.includes('Windows NT 6.3')) os = 'Windows 8.1';
        else if (userAgent.includes('Windows NT 6.2')) os = 'Windows 8';
        else if (userAgent.includes('Windows NT 6.1')) os = 'Windows 7';
    } else if (userAgent.includes('Mac')) {
        os = 'macOS';
    } else if (userAgent.includes('Linux')) {
        os = 'Linux';
    } else if (userAgent.includes('Android')) {
        os = 'Android';
    } else if (userAgent.includes('iOS') || platform.includes('iPhone') || platform.includes('iPad')) {
        os = 'iOS';
    }

    return os;
};

/**
 * Generate a simple browser fingerprint
 * This is a basic implementation for device integrity checking
 */
export const generateFingerprint = (): string => {
    const components = [
        navigator.userAgent,
        navigator.language,
        navigator.platform,
        new Date().getTimezoneOffset().toString(),
        window.screen.colorDepth.toString(),
        window.screen.width.toString(),
        window.screen.height.toString(),
    ];

    const fingerprint = components.join('|');
    return simpleHash(fingerprint);
};

/**
 * Simple hash function for fingerprint generation
 */
const simpleHash = (str: string): string => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
};

/**
 * Check if device fingerprint has changed (potential spoofing)
 */
export const verifyDeviceFingerprint = (
    storedFingerprint: string,
    currentFingerprint: string
): { isValid: boolean; reason?: string } => {
    if (storedFingerprint === currentFingerprint) {
        return { isValid: true };
    }

    return {
        isValid: false,
        reason: 'Device fingerprint mismatch - possible device change or spoofing',
    };
};

/**
 * Get device type (mobile, tablet, desktop)
 */
export const getDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
    const userAgent = navigator.userAgent;
    const width = window.screen.width;

    if (/Mobile|Android|iPhone/i.test(userAgent)) {
        return 'mobile';
    } else if (/iPad|Tablet/i.test(userAgent) || (width >= 768 && width < 1024)) {
        return 'tablet';
    }

    return 'desktop';
};

/**
 * Check if running in a trusted browser
 */
export const isTrustedBrowser = (): boolean => {
    const userAgent = navigator.userAgent;
    const trustedBrowsers = ['Chrome', 'Firefox', 'Safari', 'Edge'];

    return trustedBrowsers.some(browser => userAgent.includes(browser));
};

/**
 * Format device info for display
 */
export const formatDeviceInfo = (deviceInfo: DeviceInfo): string => {
    return `${deviceInfo.browser} on ${deviceInfo.os}`;
};
