import { http, HttpResponse, delay } from 'msw';
import {
    AttendanceRecord,
    ClockInPayload,
    ClockOutPayload,
    ManualEditPayload,
    LoginCredentials,
    AuthResponse,
    ApiResponse,
    PaginatedResponse,
    User,
    AttendanceQueryParams,
} from '@/types';

// Mock data storage
let attendanceRecords: AttendanceRecord[] = [
    {
        id: '1',
        employeeId: 'EMP001',
        employeeName: 'John Doe',
        date: '2025-12-26',
        clockInTime: '2025-12-26T08:30:00',
        clockOutTime: '2025-12-26T17:15:00',
        clockInLocation: {
            latitude: -6.2088,
            longitude: 106.8456,
            accuracy: 10,
            timestamp: Date.now(),
        },
        clockOutLocation: {
            latitude: -6.2088,
            longitude: 106.8456,
            accuracy: 12,
            timestamp: Date.now(),
        },
        clockInPhoto: '/placeholder-selfie.jpg',
        clockOutPhoto: '/placeholder-selfie.jpg',
        clockInDeviceInfo: {
            userAgent: 'Mozilla/5.0...',
            browser: 'Chrome 120',
            os: 'Windows 10/11',
            platform: 'Win32',
            screenResolution: '1920x1080',
            timezone: 'Asia/Jakarta',
            language: 'en-US',
            fingerprint: 'abc123',
        },
        clockOutDeviceInfo: {
            userAgent: 'Mozilla/5.0...',
            browser: 'Chrome 120',
            os: 'Windows 10/11',
            platform: 'Win32',
            screenResolution: '1920x1080',
            timezone: 'Asia/Jakarta',
            language: 'en-US',
            fingerprint: 'abc123',
        },
        status: 'late',
        notes: 'Traffic jam',
        editHistory: [],
        createdAt: '2025-12-26T08:30:00',
        updatedAt: '2025-12-26T17:15:00',
    },
    {
        id: '2',
        employeeId: 'EMP002',
        employeeName: 'Jane Smith',
        date: '2025-12-26',
        clockInTime: '2025-12-26T08:00:00',
        clockOutTime: null,
        clockInLocation: {
            latitude: -6.2088,
            longitude: 106.8456,
            accuracy: 15,
            timestamp: Date.now(),
        },
        clockOutLocation: null,
        clockInPhoto: '/placeholder-selfie.jpg',
        clockOutPhoto: null,
        clockInDeviceInfo: {
            userAgent: 'Mozilla/5.0...',
            browser: 'Firefox 121',
            os: 'macOS',
            platform: 'MacIntel',
            screenResolution: '1440x900',
            timezone: 'Asia/Jakarta',
            language: 'en-US',
            fingerprint: 'def456',
        },
        clockOutDeviceInfo: null,
        status: 'on_time',
        editHistory: [],
        createdAt: '2025-12-26T08:00:00',
        updatedAt: '2025-12-26T08:00:00',
    },
    {
        id: '3',
        employeeId: 'EMP003',
        employeeName: 'Robert Johnson',
        date: '2025-12-26',
        clockInTime: '2025-12-26T08:15:00',
        clockOutTime: '2025-12-26T15:30:00',
        clockInLocation: {
            latitude: -6.2088,
            longitude: 106.8456,
            accuracy: 8,
            timestamp: Date.now(),
        },
        clockOutLocation: {
            latitude: -6.2088,
            longitude: 106.8456,
            accuracy: 10,
            timestamp: Date.now(),
        },
        clockInPhoto: '/placeholder-selfie.jpg',
        clockOutPhoto: '/placeholder-selfie.jpg',
        clockInDeviceInfo: {
            userAgent: 'Mozilla/5.0...',
            browser: 'Edge 120',
            os: 'Windows 10/11',
            platform: 'Win32',
            screenResolution: '2560x1440',
            timezone: 'Asia/Jakarta',
            language: 'en-US',
            fingerprint: 'ghi789',
        },
        clockOutDeviceInfo: {
            userAgent: 'Mozilla/5.0...',
            browser: 'Edge 120',
            os: 'Windows 10/11',
            platform: 'Win32',
            screenResolution: '2560x1440',
            timezone: 'Asia/Jakarta',
            language: 'en-US',
            fingerprint: 'ghi789',
        },
        status: 'early_leave',
        notes: 'Medical appointment',
        editHistory: [],
        createdAt: '2025-12-26T08:15:00',
        updatedAt: '2025-12-26T15:30:00',
    },
];

// Mock users
const mockUsers: User[] = [
    {
        id: '1',
        name: 'John Doe',
        email: 'employee@example.com',
        role: 'employee',
        employeeId: 'EMP001',
        department: 'Engineering',
    },
    {
        id: '2',
        name: 'Jane Smith',
        email: 'hr@example.com',
        role: 'hr',
        department: 'Human Resources',
    },
];

export const handlers = [
    // Login
    http.post('/api/auth/login', async ({ request }) => {
        await delay(500);
        const credentials = await request.json() as LoginCredentials;

        const user = mockUsers.find((u) => u.email === credentials.email);

        if (!user) {
            return HttpResponse.json<ApiResponse<null>>(
                {
                    success: false,
                    error: 'Invalid credentials',
                },
                { status: 401 }
            );
        }

        const response: AuthResponse = {
            user,
            token: 'mock-jwt-token-' + Date.now(),
        };

        return HttpResponse.json<ApiResponse<AuthResponse>>({
            success: true,
            data: response,
            message: 'Login successful',
        });
    }),

    // Clock In
    http.post('/api/attendance/clock-in', async ({ request }) => {
        await delay(800);
        const payload = await request.json() as ClockInPayload;

        // Check if already clocked in today
        const today = new Date().toISOString().split('T')[0];
        const existing = attendanceRecords.find(
            (r) => r.employeeId === payload.employeeId && r.date === today
        );

        if (existing && existing.clockInTime) {
            return HttpResponse.json<ApiResponse<null>>(
                {
                    success: false,
                    error: 'Already clocked in today',
                },
                { status: 400 }
            );
        }

        // Determine status based on time (assuming 08:00 is on time)
        const clockInHour = new Date(payload.timestamp).getHours();
        const clockInMinute = new Date(payload.timestamp).getMinutes();
        let status: AttendanceRecord['status'] = 'on_time';

        if (clockInHour > 8 || (clockInHour === 8 && clockInMinute > 15)) {
            status = 'late';
        }

        const newRecord: AttendanceRecord = {
            id: Date.now().toString(),
            employeeId: payload.employeeId,
            employeeName: mockUsers.find((u) => u.employeeId === payload.employeeId)?.name || 'Unknown',
            date: today,
            clockInTime: payload.timestamp,
            clockOutTime: null,
            clockInLocation: payload.location,
            clockOutLocation: null,
            clockInPhoto: payload.photo,
            clockOutPhoto: null,
            clockInDeviceInfo: payload.deviceInfo,
            clockOutDeviceInfo: null,
            status,
            editHistory: [],
            createdAt: payload.timestamp,
            updatedAt: payload.timestamp,
        };

        attendanceRecords.push(newRecord);

        return HttpResponse.json<ApiResponse<AttendanceRecord>>({
            success: true,
            data: newRecord,
            message: 'Clock in successful',
        });
    }),

    // Clock Out
    http.post('/api/attendance/clock-out', async ({ request }) => {
        await delay(800);
        const payload = await request.json() as ClockOutPayload;

        const record = attendanceRecords.find((r) => r.id === payload.attendanceId);

        if (!record) {
            return HttpResponse.json<ApiResponse<null>>(
                {
                    success: false,
                    error: 'Attendance record not found',
                },
                { status: 404 }
            );
        }

        if (record.clockOutTime) {
            return HttpResponse.json<ApiResponse<null>>(
                {
                    success: false,
                    error: 'Already clocked out',
                },
                { status: 400 }
            );
        }

        // Determine if early leave (before 17:00)
        const clockOutHour = new Date(payload.timestamp).getHours();
        if (clockOutHour < 17 && record.status !== 'late') {
            record.status = 'early_leave';
        }

        record.clockOutTime = payload.timestamp;
        record.clockOutLocation = payload.location;
        record.clockOutPhoto = payload.photo;
        record.clockOutDeviceInfo = payload.deviceInfo;
        record.updatedAt = payload.timestamp;

        return HttpResponse.json<ApiResponse<AttendanceRecord>>({
            success: true,
            data: record,
            message: 'Clock out successful',
        });
    }),

    // Get attendance list
    http.get('/api/attendance/list', async ({ request }) => {
        await delay(600);
        const url = new URL(request.url);
        const page = parseInt(url.searchParams.get('page') || '1');
        const pageSize = parseInt(url.searchParams.get('pageSize') || '10');
        const search = url.searchParams.get('search') || '';

        let filtered = [...attendanceRecords];

        // Apply search filter
        if (search) {
            filtered = filtered.filter(
                (r) =>
                    r.employeeName.toLowerCase().includes(search.toLowerCase()) ||
                    r.employeeId.toLowerCase().includes(search.toLowerCase())
            );
        }

        // Pagination
        const total = filtered.length;
        const totalPages = Math.ceil(total / pageSize);
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        const paginatedData = filtered.slice(start, end);

        const response: PaginatedResponse<AttendanceRecord> = {
            success: true,
            data: paginatedData,
            pagination: {
                page,
                pageSize,
                total,
                totalPages,
            },
        };

        return HttpResponse.json(response);
    }),

    // Manual edit attendance
    http.patch('/api/attendance/manual-edit', async ({ request }) => {
        await delay(700);
        const payload = await request.json() as ManualEditPayload;

        const record = attendanceRecords.find((r) => r.id === payload.attendanceId);

        if (!record) {
            return HttpResponse.json<ApiResponse<null>>(
                {
                    success: false,
                    error: 'Attendance record not found',
                },
                { status: 404 }
            );
        }

        // Create edit history entries
        Object.entries(payload.changes).forEach(([field, newValue]) => {
            if (newValue !== undefined) {
                const oldValue = (record as any)[field];
                record.editHistory.push({
                    id: Date.now().toString() + Math.random(),
                    timestamp: new Date().toISOString(),
                    editorId: payload.editorId,
                    editorName: payload.editorName,
                    field,
                    oldValue: String(oldValue || 'N/A'),
                    newValue: String(newValue),
                    reason: payload.reason,
                });
            }
        });

        // Apply changes
        Object.assign(record, payload.changes);
        record.updatedAt = new Date().toISOString();

        return HttpResponse.json<ApiResponse<AttendanceRecord>>({
            success: true,
            data: record,
            message: 'Attendance record updated successfully',
        });
    }),

    // Validate location (geofence check)
    http.get('/api/attendance/validate-location', async ({ request }) => {
        await delay(300);
        const url = new URL(request.url);
        const lat = parseFloat(url.searchParams.get('lat') || '0');
        const lon = parseFloat(url.searchParams.get('lon') || '0');

        // Mock office location
        const officeLat = -6.2088;
        const officeLon = 106.8456;
        const radiusMeters = 500;

        // Simple distance calculation
        const R = 6371e3; // Earth radius in meters
        const φ1 = (lat * Math.PI) / 180;
        const φ2 = (officeLat * Math.PI) / 180;
        const Δφ = ((officeLat - lat) * Math.PI) / 180;
        const Δλ = ((officeLon - lon) * Math.PI) / 180;

        const a =
            Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;

        const isValid = distance <= radiusMeters;

        return HttpResponse.json<ApiResponse<{ isValid: boolean; distance: number }>>({
            success: true,
            data: {
                isValid,
                distance: Math.round(distance),
            },
            message: isValid ? 'Location valid' : 'Outside office area',
        });
    }),
];
