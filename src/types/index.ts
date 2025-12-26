/**
 * User and Authentication Types
 */
export type UserRole = 'employee' | 'hr';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    employeeId?: string;
    department?: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface AuthResponse {
    user: User;
    token: string;
}

/**
 * Location and GPS Types
 */
export interface LocationData {
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: number;
    address?: string;
}

export interface GPSSpoofingWarning {
    isSuspicious: boolean;
    reason?: string;
    confidence: number;
}

/**
 * Device Information Types
 */
export interface DeviceInfo {
    userAgent: string;
    browser: string;
    os: string;
    platform: string;
    screenResolution: string;
    timezone: string;
    language: string;
    fingerprint: string;
}

/**
 * Attendance Types
 */
export type AttendanceStatus =
    | 'on_time'
    | 'late'
    | 'early_leave'
    | 'absent'
    | 'incomplete';

export interface AttendanceRecord {
    id: string;
    employeeId: string;
    employeeName: string;
    date: string;
    clockInTime: string | null;
    clockOutTime: string | null;
    clockInLocation: LocationData | null;
    clockOutLocation: LocationData | null;
    clockInPhoto: string | null; // base64 image
    clockOutPhoto: string | null; // base64 image
    clockInDeviceInfo: DeviceInfo | null;
    clockOutDeviceInfo: DeviceInfo | null;
    status: AttendanceStatus;
    notes?: string;
    editHistory: EditHistoryEntry[];
    createdAt: string;
    updatedAt: string;
}

/**
 * Clock In/Out Payloads
 */
export interface ClockInPayload {
    employeeId: string;
    timestamp: string;
    location: LocationData;
    photo: string; // base64
    deviceInfo: DeviceInfo;
}

export interface ClockOutPayload {
    attendanceId: string;
    employeeId: string;
    timestamp: string;
    location: LocationData;
    photo: string; // base64
    deviceInfo: DeviceInfo;
}

/**
 * Manual Edit Types
 */
export interface ManualEditPayload {
    attendanceId: string;
    editorId: string;
    editorName: string;
    changes: {
        clockInTime?: string;
        clockOutTime?: string;
        status?: AttendanceStatus;
        notes?: string;
    };
    reason: string;
}

export interface EditHistoryEntry {
    id: string;
    timestamp: string;
    editorId: string;
    editorName: string;
    field: string;
    oldValue: string;
    newValue: string;
    reason: string;
}

/**
 * API Response Types
 */
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: {
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
    };
}

/**
 * Filter and Query Types
 */
export interface AttendanceFilters {
    startDate?: string;
    endDate?: string;
    employeeId?: string;
    status?: AttendanceStatus;
    department?: string;
}

export interface AttendanceQueryParams extends AttendanceFilters {
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    search?: string;
}

/**
 * Notification Types
 */
export type NotificationType = 'info' | 'warning' | 'error' | 'success';

export interface NotificationMessage {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    timestamp: number;
    dismissed: boolean;
}

/**
 * Work Schedule Types (for determining late/early)
 */
export interface WorkSchedule {
    startTime: string; // HH:mm format
    endTime: string;
    lateThresholdMinutes: number;
    earlyLeaveThresholdMinutes: number;
}
