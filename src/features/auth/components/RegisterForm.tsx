"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button, Input } from "@/components/ui";
import { AuthHeader } from "@/components/shared/AuthHeader";
import { useRegister } from "../services";
import { registerSchema, type RegisterFormData } from "../schemas";

interface AddressData {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
}

export function RegisterForm() {
  const router = useRouter();
  const registerMutation = useRegister();
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [showAddressFields, setShowAddressFields] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
  });

  async function handleCepBlur(cep: string) {
    const cleanCep = cep.replace(/\D/g, "");
    if (cleanCep.length !== 8) return;

    setIsLoadingCep(true);
    try {
      const response = await fetch(
        `https://viacep.com.br/ws/${cleanCep}/json/`,
      );
      const data: AddressData & { erro?: boolean } = await response.json();

      if (!data.erro) {
        setValue("street", data.logradouro || "", { shouldValidate: true });
        setValue("neighborhood", data.bairro || "", { shouldValidate: true });
        setValue("city", data.localidade || "", { shouldValidate: true });
        setValue("state", data.uf || "", { shouldValidate: true });
        setShowAddressFields(true);
      }
    } catch {
    } finally {
      setIsLoadingCep(false);
    }
  }

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerMutation.mutateAsync({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        zipCode: data.zipCode,
        street: data.street,
        number: data.number,
        complement: data.complement || undefined,
        neighborhood: data.neighborhood,
        city: data.city,
        state: data.state,
      });

      setIsSuccess(true);
      toast.success("Cadastro realizado com sucesso! Redirecionando...");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Erro ao criar conta. Tente novamente.";
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AuthHeader showLoginButton />

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md space-y-6.25">
          <h1 className="text-2xl sm:text-[28px]/12.5 font-semibold text-center">
            Cadastre-se
          </h1>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="bg-white rounded-[5px] p-7.5 space-y-5 border border-border"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input
                label="Nome"
                type="text"
                placeholder="ex: José"
                autoComplete="given-name"
                error={errors.firstName?.message}
                {...register("firstName")}
              />
              <Input
                label="Sobrenome"
                type="text"
                placeholder="ex: Lima"
                autoComplete="family-name"
                error={errors.lastName?.message}
                {...register("lastName")}
              />
            </div>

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
              placeholder="Insira sua senha"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register("password")}
            />

            <div className="border-b border-border" />

            <Input
              label="CEP"
              type="text"
              placeholder="Insira seu CEP"
              autoComplete="postal-code"
              error={errors.zipCode?.message}
              {...register("zipCode", {
                onBlur: (e) => handleCepBlur(e.target.value),
              })}
            />

            {isLoadingCep && (
              <p className="text-sm text-muted">Buscando endereço...</p>
            )}

            {showAddressFields && (
              <>
                <Input
                  label="Endereço"
                  type="text"
                  placeholder="Rua, Avenida..."
                  autoComplete="street-address"
                  error={errors.street?.message}
                  {...register("street")}
                />

                <Input
                  label="Número"
                  type="text"
                  placeholder="123"
                  error={errors.number?.message}
                  {...register("number")}
                />

                <Input
                  label="Complemento"
                  type="text"
                  placeholder="Apto, Sala, etc (opcional)"
                  error={errors.complement?.message}
                  {...register("complement")}
                />

                <Input
                  label="Bairro"
                  type="text"
                  placeholder=""
                  error={errors.neighborhood?.message}
                  {...register("neighborhood")}
                />

                <Input
                  label="Cidade"
                  type="text"
                  placeholder=""
                  error={errors.city?.message}
                  {...register("city")}
                />

                <Input
                  label="Estado"
                  type="text"
                  placeholder="SP"
                  error={errors.state?.message}
                  {...register("state")}
                />
              </>
            )}

            <Button
              type="submit"
              className="font-semibold"
              disabled={!isValid || registerMutation.isPending || isSuccess}
            >
              {registerMutation.isPending ? "Cadastrando..." : "Cadastrar-se"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
