"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Logo } from "@/components/images/Logo";
import { Button, Input } from "@/components/ui";
import { useLogin } from "../services";
import { loginSchema, type LoginFormData } from "../schemas";
import { getDefaultRoute } from "@/lib/permissions";

export function LoginAdminForm() {
  const router = useRouter();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await login.mutateAsync({
        email: data.email,
        password: data.password,
      });

      if (response.data.user.role !== "admin") {
        toast.error("Acesso não autorizado");
        return;
      }

      const defaultRoute = getDefaultRoute(response.data.user);
      router.push(defaultRoute);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "E-mail ou senha inválidos";
      toast.error(message);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-7.5">
        <div className="flex flex-col items-center gap-4">
          <Logo size={48} />
        </div>

        <h1 className="text-2xl sm:text-[28px]/12.5 font-semibold text-center">
          Login Admin
        </h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-[5px] p-7.5 space-y-5 border border-border"
        >
          <Input
            label="E-mail"
            type="email"
            placeholder="Insira seu e-mail"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />

          <Input
            label="Senha de acesso"
            type="password"
            placeholder="••••••••••••"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />

          <Button
            type="submit"
            className="font-semibold"
            disabled={!isValid || login.isPending}
          >
            {login.isPending ? "Entrando..." : "Acessar conta"}
          </Button>
        </form>
      </div>
    </main>
  );
}
