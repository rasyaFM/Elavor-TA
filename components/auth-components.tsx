import { Button } from "./ui/button"
import CustomLink from "./custom-link"

// Tampil saat belum login: Login (teks) + Register (tombol gold)
export function SignIn() {
  return (
    <div className="flex items-center gap-2">
      <CustomLink
        href="/login"
        className="rounded-full px-4 py-2 text-sm font-medium text-canvas/90 hover:text-canvas"
      >
        Masuk
      </CustomLink>
      <Button asChild variant="gold" size="sm">
        <CustomLink href="/register">Daftar</CustomLink>
      </Button>
    </div>
  )
}
