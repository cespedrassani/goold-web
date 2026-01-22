"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button, Input } from "@/components/ui";
import { useMe } from "@/features/auth/services";
import { useUpdateProfile } from "../services";
import { profileSchema, type ProfileFormData } from "../schemas";

interface AddressData {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

export function ProfileForm() {
  const { data: user, isLoading: isLoadingUser, refetch } = useMe();
  const updateProfile = useUpdateProfile();
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [showAddressFields, setShowAddressFields] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      zipCode: "",
      street: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
    },
  });

  const zipCodeValue = watch("zipCode");

  useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        zipCode: user.zipCode || "",
        street: user.street || "",
        number: user.number || "",
        complement: user.complement || "",
        neighborhood: user.neighborhood || "",
        city: user.city || "",
        state: user.state || "",
      });

      if (user.street || user.city || user.neighborhood) {
        setShowAddressFields(true);
      }
    }
  }, [user, reset]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  async function handleCepBlur() {
    const cep = (zipCodeValue || "").replace(/\D/g, "");
    if (cep.length !== 8) return;

    setIsLoadingCep(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data: AddressData = await response.json();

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

  function onSubmit(data: ProfileFormData) {
    updateProfile.mutate(
      {
        firstName: data.firstName,
        lastName: data.lastName,
        zipCode: data.zipCode || undefined,
        street: data.street || undefined,
        number: data.number || undefined,
        complement: data.complement || undefined,
        neighborhood: data.neighborhood || undefined,
        city: data.city || undefined,
        state: data.state || undefined,
      },
      {
        onSuccess: () => {
          toast.success("Perfil atualizado com sucesso!");
        },
        onError: (error) => {
          const message =
            error instanceof Error
              ? error.message
              : "Erro ao atualizar perfil. Tente novamente.";
          toast.error(message);
        },
      },
    );
  }

  if (isLoadingUser) {
    return (
      <div className="h-screen flex flex-col overflow-hidden">
        <PageHeader
          title="Minha conta"
          description="Ajuste informações da sua conta de forma simples"
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <PageHeader
        title="Minha conta"
        description="Ajuste informações da sua conta de forma simples"
      />
      <div className="flex-1 overflow-y-auto p-4 sm:p-8.5">
        <div className="bg-white rounded-[5px] px-4 sm:px-7.5 border border-border w-full sm:w-fit mx-auto">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="w-full max-w-sm space-y-4 py-8"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nome"
                type="text"
                {...register("firstName")}
                error={errors.firstName?.message}
                autoComplete="given-name"
              />
              <Input
                label="Sobrenome"
                type="text"
                {...register("lastName")}
                error={errors.lastName?.message}
                autoComplete="family-name"
              />
            </div>

            <Input
              label="E-mail"
              type="email"
              value={user?.email || ""}
              disabled
              autoComplete="email"
            />

            <div className="border-b border-border" />

            <Input
              label="CEP"
              type="text"
              {...register("zipCode")}
              onBlur={handleCepBlur}
              error={errors.zipCode?.message}
              autoComplete="postal-code"
            />

            {isLoadingCep && (
              <p className="text-sm text-muted">Buscando endereço...</p>
            )}

            {showAddressFields && (
              <>
                <Input
                  label="Endereço"
                  type="text"
                  {...register("street")}
                  error={errors.street?.message}
                  autoComplete="street-address"
                />

                <Input
                  label="Número"
                  type="text"
                  {...register("number")}
                  error={errors.number?.message}
                />

                <Input
                  label="Complemento"
                  type="text"
                  {...register("complement")}
                  error={errors.complement?.message}
                />

                <Input
                  label="Bairro"
                  type="text"
                  {...register("neighborhood")}
                  error={errors.neighborhood?.message}
                />

                <Input
                  label="Cidade"
                  type="text"
                  {...register("city")}
                  error={errors.city?.message}
                />

                <Input
                  label="Estado"
                  type="text"
                  {...register("state")}
                  error={errors.state?.message}
                />
              </>
            )}

            <Button
              type="submit"
              className="font-semibold"
              disabled={updateProfile.isPending}
            >
              {updateProfile.isPending ? "Salvando..." : "Salvar"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
