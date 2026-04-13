"use client";
import useAdminDashboard from "@/components/admin/useAdminDashboard";
import { useNotificationStore } from "@/store/useNotificationStore";
import { adminCrypto, adminCryptoWallet } from "@/types/appTypes";
import { CRYPTOCURRENCIES } from "@/utils";
import { CheckCheckIcon, Trash2Icon } from "lucide-react";
import React, { useState } from "react";

type Props = {
  initialData?: adminCrypto | null;
};

export default function EditAdminCryptoForm({ initialData }: Props) {
  const [form, setForm] = useState<Partial<adminCrypto>>(
    initialData ?? {
      name: "",
      identifier: "",
      currency: "",
      color: "",
      isActive: true,
      wallets: [
        {
          id: crypto.randomUUID(),
          network: "",
          address: "",
          balance: 0,
          requiresNetwork: false,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          adminCryptoId: "",
        },
      ],
    },
  );
  const [isSelectDelete, setIsSelectDelete] = useState(false);
  const [isAdminCryptoLoading, setIsAdminCryptoLoading] = useState(false);
  const { adminWallets, setAdminWallets, closeModal } = useAdminDashboard();
  const { showNotification } = useNotificationStore();
  const availableNetworks = CRYPTOCURRENCIES.find(
    (wlt) => wlt.name === form.name,
  );

  const handleChange = (key: keyof adminCrypto, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleWalletChange = (
    index: number,
    key: keyof adminCryptoWallet,
    value: any,
  ) => {
    const newWallets = [...(form.wallets || [])];
    newWallets[index] = { ...newWallets[index], [key]: value };
    setForm((prev) => ({ ...prev, wallets: newWallets }));
  };

  const addWallet = () => {
    setForm((prev) => ({
      ...prev,
      wallets: [
        ...(prev.wallets || []),
        {
          id: crypto.randomUUID(),
          network: "",
          address: "",
          balance: 0,
          requiresNetwork: false,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          adminCryptoId: "",
        },
      ],
    }));
  };

  const removeWallet = (index: number) => {
    setForm((prev) => ({
      ...prev,
      wallets: prev.wallets?.filter((_, i) => i !== index) || [],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdminCryptoLoading(true);
    try {
      const res = await fetch("/api/admin/crypto", {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        throw new Error("Failed to create wallet");
      }

      const resData = await res.json();
      // console.log(resData.data);

      const newData = [
        ...adminWallets,
        resData.data.data,
      ] as unknown as adminCrypto[];

      setAdminWallets(newData);
      showNotification({
        type: "success",
        message: `Crypto Updated`,
      });
      closeModal();
      setIsAdminCryptoLoading(false);
    } catch (error) {
      setIsAdminCryptoLoading(false);
    } finally {
      setIsAdminCryptoLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gray-50 dark:bg-gray-800 p-6 rounded-2xl shadow-md dark:text-gray-200  max-w-2xl mx-auto space-y-6"
    >
      <h2 className="text-xl font-semibold text-center text-gray-800 dark:text-gray-100">
        {initialData ? "Edit Admin Crypto" : "Add New Admin Crypto"}
      </h2>

      {/* Basic fields */}
      <div className="flex flex-row justify-between">
        <p className="text-green-700 text-3xl">{form.name}</p>
        {!isSelectDelete ? (
          <Trash2Icon
            className="dark:text-white text-gray-800 hover:cursor-pointer"
            onClick={() => setIsSelectDelete(!isSelectDelete)}
          />
        ) : (
          <div
            className="flex flex-col hover:cursor-pointer"
            onClick={() => setIsSelectDelete(!isSelectDelete)}
          >
            <div className="flex items-center text-2xl space-x-8">
              <div className="text-red-500 ">
                <CheckCheckIcon />
                yes
              </div>
              <div className="text-green-700 ">
                <p>X</p>
                No
              </div>
            </div>
            <p>Are you sure</p>
          </div>
        )}
      </div>
      {/* <div className="grid  gap-4">
        <label htmlFor=""></label>
        <input
          className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
          placeholder="Name"
          value={form.name || ""}
          onChange={(e) => handleChange("name", e.target.value)}
          required
        />
      </div> */}

      {/* Active toggle */}
      <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
        <input
          type="checkbox"
          checked={form.isActive ?? true}
          onChange={(e) => handleChange("isActive", e.target.checked)}
        />
        Active
      </label>

      {/* Wallets */}
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-800 dark:text-gray-200">
          Wallets
        </h3>
        {(form.wallets || []).map((wallet, i) => (
          <div
            key={wallet.id}
            className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-600 space-y-3"
          >
            <select
              value={wallet.network}
              onChange={(e) => handleWalletChange(i, "network", e.target.value)}
              className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600 text-sm"
              required
            >
              <option value="">Select network...</option>
              {availableNetworks?.networks.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
            {/* <input
              className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600"
              placeholder="Network (e.g. Ethereum)"
              value={wallet.network}
              onChange={(e) => handleWalletChange(i, "network", e.target.value)}
            /> */}
            <input
              className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600"
              placeholder="Address"
              value={wallet.address}
              onChange={(e) => handleWalletChange(i, "address", e.target.value)}
            />
            {/* <input
              type="number"
              className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600"
              placeholder="Balance"
              value={wallet.balance}
              onChange={(e) =>
                handleWalletChange(i, "balance", parseFloat(e.target.value))
              }
            /> */}

            {form.wallets!.length > 1 && (
              <button
                type="button"
                onClick={() => removeWallet(i)}
                className="text-xs text-red-500 hover:underline"
              >
                Remove Wallet
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={addWallet}
          className="text-blue-500 text-sm hover:underline"
        >
          + Add another wallet
        </button>
      </div>

      {/* Submit */}
      <button
        disabled={isAdminCryptoLoading}
        type="submit"
        className={`w-full py-2 rounded-2xl font-medium text-white transition ${
          initialData
            ? "bg-green-600 hover:bg-green-700"
            : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        {isAdminCryptoLoading
          ? "Saving..."
          : initialData
            ? "Save Changes"
            : "Add Crypto"}
      </button>
    </form>
  );
}
