import { AttendanceRecord } from '@/types';
import { saveAs } from 'file-saver';

/**
 * Export attendance data to CSV file
 */
export const exportToCSV = (data: AttendanceRecord[], filename: string = 'attendance-report'): void => {
    if (!data || data.length === 0) {
        throw new Error('No data to export');
    }

    // Define CSV headers
    const headers = [
        'Employee ID',
        'Employee Name',
        'Date',
        'Clock In Time',
        'Clock Out Time',
        'Clock In Location',
        'Clock Out Location',
        'Status',
        'Notes',
        'Device Info (Clock In)',
        'Device Info (Clock Out)',
    ];

    // Convert data to CSV rows
    const rows = data.map((record) => [
        record.employeeId,
        record.employeeName,
        record.date,
        record.clockInTime || 'N/A',
        record.clockOutTime || 'N/A',
        record.clockInLocation
            ? `${record.clockInLocation.latitude}, ${record.clockInLocation.longitude}`
            : 'N/A',
        record.clockOutLocation
            ? `${record.clockOutLocation.latitude}, ${record.clockOutLocation.longitude}`
            : 'N/A',
        record.status.replace('_', ' ').toUpperCase(),
        record.notes || '',
        record.clockInDeviceInfo
            ? `${record.clockInDeviceInfo.browser} on ${record.clockInDeviceInfo.os}`
            : 'N/A',
        record.clockOutDeviceInfo
            ? `${record.clockOutDeviceInfo.browser} on ${record.clockOutDeviceInfo.os}`
            : 'N/A',
    ]);

    // Combine headers and rows
    const csvContent = [
        headers.join(','),
        ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const timestamp = new Date().toISOString().split('T')[0];
    saveAs(blob, `${filename}-${timestamp}.csv`);
};

/**
 * Export filtered attendance data with custom columns
 */
export const exportCustomCSV = (
    data: AttendanceRecord[],
    columns: string[],
    filename: string = 'attendance-custom-report'
): void => {
    if (!data || data.length === 0) {
        throw new Error('No data to export');
    }

    // Map column names to data accessors
    const columnMap: Record<string, (record: AttendanceRecord) => string> = {
        'Employee ID': (r) => r.employeeId,
        'Employee Name': (r) => r.employeeName,
        Date: (r) => r.date,
        'Clock In Time': (r) => r.clockInTime || 'N/A',
        'Clock Out Time': (r) => r.clockOutTime || 'N/A',
        Status: (r) => r.status.replace('_', ' ').toUpperCase(),
        Notes: (r) => r.notes || '',
    };

    // Convert data based on selected columns
    const rows = data.map((record) =>
        columns.map((col) => columnMap[col]?.(record) || '')
    );

    // Combine headers and rows
    const csvContent = [
        columns.join(','),
        ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const timestamp = new Date().toISOString().split('T')[0];
    saveAs(blob, `${filename}-${timestamp}.csv`);
};
