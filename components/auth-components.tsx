import { signOut } from "auth"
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

export function SignOut(props: React.ComponentPropsWithRef<typeof Button>) {
  return (
    <form
      action={async () => {
        "use server"
        await signOut({ redirectTo: "/" })
      }}
      className="w-full"
    >
      <Button type="submit" variant="ghost" className="w-full justify-start px-2" {...props}>
        Keluar
      </Button>
    </form>
  )
}
