/** Pesan yang menjelaskan penyebab kegagalan API, bukan sekadar "Unauthorized". */
export function explainStatus(status: number, message?: string): string {
  if (status === 401) return "Sesi Anda tidak valid atau akun tidak ditemukan di database. Silakan keluar lalu masuk kembali.";
  if (status === 403) return message || "Anda tidak memiliki akses ke data ini.";
  if (status >= 500) return "Server atau database bermasalah. Periksa koneksi MongoDB dan pesan error di terminal.";
  return message || "Gagal memuat data.";
}
