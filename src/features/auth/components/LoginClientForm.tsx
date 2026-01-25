"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AuthHeader } from "@/components/shared/AuthHeader";
import { Button, Input } from "@/components/ui";
import { useLogin } from "../services";
import { loginSchema, type LoginFormData } from "../schemas";
import { getDefaultRoute } from "@/lib/permissions";

export function LoginClientForm() {
  const router = useRouter();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  const email = useWatch({ control, name: "email" });
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "");

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await login.mutateAsync({
        email: data.email,
        password: data.password,
      });

      const defaultRoute = getDefaultRoute(response.data.user);
      router.push(defaultRoute);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "E-mail ou senha inválidos";
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AuthHeader showRegisterButton />

      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md space-y-6.25">
          <h1 className="text-2xl sm:text-[28px]/12.5 font-semibold text-center">
            Entre na sua conta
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

            {isValidEmail && (
              <Input
                label="Senha de acesso"
                type="password"
                placeholder="••••••••••••"
                autoComplete="current-password"
                error={errors.password?.message}
                {...register("password")}
              />
            )}

            <Button
              type="submit"
              className="font-semibold"
              disabled={!isValid || login.isPending}
            >
              {login.isPending ? "Entrando..." : "Acessar conta"}
            </Button>

            <div className="flex flex-col sm:flex-row gap-1 sm:gap-0 sm:justify-between text-center sm:text-left">
              <p className="text-sm sm:text-base/5">
                Ainda não tem um cadastro?
              </p>
              <Link
                href="/cadastro"
                className="font-bold text-sm sm:text-base/5 underline hover:no-underline"
              >
                Cadastre-se
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
