import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/admin.api";
import { getApiErrorPresentation } from "../../api/errors";
import { ErrorState } from "../../components/common/ErrorState";
import { LoadingState } from "../../components/common/LoadingState";
import { EmptyState } from "../../components/common/EmptyState";
import { PageHeader } from "../../components/common/PageHeader";

const createUserSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["receptionist", "patient", "doctor"]),
  phone: z.string().optional(),
});

type CreateUserFormValues = z.infer<typeof createUserSchema>;

export const AdminUsersPage = () => {
  const queryClient = useQueryClient();
  const [createError, setCreateError] = useState<unknown | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const usersQuery = useQuery({
    queryKey: ["admin", "users"],
    queryFn: adminApi.getUsers,
  });

  const createMutation = useMutation({
    mutationFn: adminApi.createUser,
    onSuccess: (createdUser) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      reset({
        name: "",
        email: "",
        password: "",
        role: "receptionist",
        phone: "",
      });
      setCreateError(null);
      setSuccessMessage(
        `User created successfully: ${createdUser.name} (${createdUser.email})`,
      );
    },
    onError: (error) => {
      getApiErrorPresentation(error, {
        resourceName: "User",
        fallbackMessage: "Could not create user.",
      });
      setCreateError(error);
      setSuccessMessage(null);
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "receptionist",
      phone: "",
    },
  });

  const onSubmit = async (values: CreateUserFormValues) => {
    setCreateError(null);
    setSuccessMessage(null);
    await createMutation.mutateAsync(values);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Create and manage clinic staff and patients."
      />

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Create User</h2>
        <form
          className="mt-4 grid gap-4 md:grid-cols-2"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              {...register("name")}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
            />
            {errors.name ? (
              <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              type="email"
              {...register("email")}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
            />
            {errors.email ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              {...register("password")}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
            />
            {errors.password ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Role
            </label>
            <select
              {...register("role")}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
            >
              <option value="receptionist">Receptionist</option>
              <option value="doctor">Doctor</option>
              <option value="patient">Patient</option>
            </select>
            {errors.role ? (
              <p className="mt-1 text-xs text-red-600">{errors.role.message}</p>
            ) : null}
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Phone (optional)
            </label>
            <input
              {...register("phone")}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
            />
            {errors.phone ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.phone.message}
              </p>
            ) : null}
          </div>

          {createError ? (
            <div className="md:col-span-2">
              <ErrorState
                message="Could not create user."
                error={createError}
                resourceName="User"
              />
            </div>
          ) : null}
          {successMessage ? (
            <p className="md:col-span-2 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {successMessage}
            </p>
          ) : null}

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
              className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {createMutation.isPending ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Clinic Users
        </h2>

        {usersQuery.isLoading ? (
          <LoadingState message="Loading users..." />
        ) : null}
        {usersQuery.isError ? (
          <ErrorState
            message="Failed to load users."
            error={usersQuery.error}
            resourceName="Users"
            onRetry={() => usersQuery.refetch()}
          />
        ) : null}

        {usersQuery.isSuccess && usersQuery.data.length === 0 ? (
          <EmptyState message="No users found." />
        ) : null}

        {usersQuery.isSuccess && usersQuery.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Name
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Email
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Role
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-600">
                    Phone
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersQuery.data.map((user) => (
                  <tr key={user.id}>
                    <td className="px-3 py-2 text-slate-800">{user.name}</td>
                    <td className="px-3 py-2 text-slate-600">{user.email}</td>
                    <td className="px-3 py-2 text-slate-600 uppercase">
                      {user.role}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {user.phone ?? "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
};
