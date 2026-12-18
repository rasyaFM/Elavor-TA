import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { auth } from "auth"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import { SignIn } from "./auth-components"
import SignOutMenuItem from "./sign-out-menu-item"
import CustomLink from "./custom-link"

// Inisial untuk avatar (sebelumnya menampilkan seluruh email di dalam lingkaran)
function initials(name?: string | null, email?: string | null) {
  const source = (name || email || "?").trim()
  const parts = source.split(/\s+/).slice(0, 2)
  return parts.map((p) => p[0]?.toUpperCase()).join("") || "?"
}

export default async function UserButton() {
  const session = await auth()
  if (!session?.user) return <SignIn />

  const { name, email, image } = session.user
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Menu akun"
        className="flex items-center gap-2 rounded-full p-1 pr-3 text-canvas hover:bg-canvas/10 data-[state=open]:bg-canvas/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        <Avatar className="h-9 w-9">
          {/* ASSET: foto profil default (opsional) — bulat 128×128px; dipakai bila user belum punya foto */}
          {image && <AvatarImage src={image} alt={name ?? ""} />}
          <AvatarFallback className="bg-gold text-sm font-semibold text-ink">
            {initials(name, email)}
          </AvatarFallback>
        </Avatar>
        <span className="max-w-[10rem] truncate text-sm">{name}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60 rounded-2xl border-mist bg-white p-2 text-ink" align="end">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="truncate text-xs text-ink/60">{email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-2 py-2">
          <CustomLink href="/profile">Profil Saya</CustomLink>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <SignOutMenuItem />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
