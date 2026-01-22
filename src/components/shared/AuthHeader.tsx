import Link from "next/link";
import { Logo } from "@/components/images/Logo";
import { Button } from "@/components/ui";

interface AuthHeaderProps {
  showRegisterButton?: boolean;
  showLoginButton?: boolean;
}

export function AuthHeader({
  showRegisterButton = false,
  showLoginButton = false,
}: AuthHeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-white flex items-center justify-between px-4 sm:px-8 md:px-25 py-4 sm:py-5 border-b border-border">
      <Link href="/" aria-label="Ir para página inicial">
        <Logo size={43.7} />
      </Link>
      {showRegisterButton && !showLoginButton && (
        <Link href="/cadastro">
          <Button className="w-auto px-6">Cadastre-se</Button>
        </Link>
      )}
      {showLoginButton && !showRegisterButton && (
        <Link href="/login">
          <Button className="w-auto px-6">Login</Button>
        </Link>
      )}
    </header>
  );
}
