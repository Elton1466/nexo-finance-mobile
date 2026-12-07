import { Platform, Share } from 'react-native';
import { File, Paths } from 'expo-file-system';
import type { Transaction } from '../models';
import { buildExportFilename, buildTransactionsXlsx } from './excelBuilder';

const XLSX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export async function exportTransactionsToExcel(
  transactions: readonly Transaction[],
): Promise<string> {
  const filename = buildExportFilename();
  const bytes = buildTransactionsXlsx(transactions);

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const buffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: XLSX_MIME_TYPE });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return filename;
  }

  const file = new File(Paths.cache, filename);
  file.write(bytes);

  try {
    if (await File.canPreview(file)) {
      await File.preview(file, { title: filename, mimeType: XLSX_MIME_TYPE });
      return filename;
    }
  } catch {
    // Fall back to system share sheet when native preview is unavailable
  }

  await Share.share({
    title: filename,
    url: file.uri,
    message: `Extrato Nexo exportado: ${filename}`,
  });

  return filename;
}
