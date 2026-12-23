import ExcelJS from 'exceljs';
import { saveFile } from '@shared/saveFile';
import type { Student } from '@shared/types';

export async function exportToExcel(students: Student[]): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Students');
  sheet.columns = [
    { header: 'ID', key: 'id', width: 12 },
    { header: 'Name', key: 'name', width: 28 },
    { header: 'Programme', key: 'programme', width: 24 },
    { header: 'Group', key: 'group', width: 12 },
    { header: 'Year', key: 'year', width: 8 },
    { header: 'GPA', key: 'gpa', width: 8 },
    { header: 'Attendance, %', key: 'attendance', width: 14 },
    { header: 'Credits', key: 'credits', width: 10 },
    { header: 'Enrolled', key: 'enrolled', width: 12 },
    { header: 'Status', key: 'status', width: 12 },
  ];
  sheet.addRows(students);
  sheet.getRow(1).font = { bold: true };
  saveFile((await workbook.xlsx.writeBuffer()) as ArrayBuffer, 'students.xlsx');
}
