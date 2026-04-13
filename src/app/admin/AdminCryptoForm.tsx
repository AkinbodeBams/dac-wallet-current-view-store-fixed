"use client";

import Select from "react-select";

import { FC } from "react";
import useAdminDashboard, {
  WalletInput,
} from "@/components/admin/useAdminDashboard";
import { useNotificationStore } from "@/store/useNotificationStore";
import { CRYPTOCURRENCIES } from "@/utils";

const AdminCryptoForm: FC = () => {
  const {
    setSelectedCryptoId,
    setSelectedCrypto,
    handleSubmit,
    wallets,
    isLoading,
    setWallets,
    selectedCryptoId,
    adminCryptoFormMode,
    handleCancel,
    adminWallets,
  } = useAdminDashboard();
  const { showNotification } = useNotificationStore();
  const usedCryptos = adminWallets.map((w) => w.name);

  const availableCryptos = CRYPTOCURRENCIES.filter(
    (c) => !usedCryptos.includes(c.name),
  );

  const options = availableCryptos.map((c) => ({
    value: c.id,
    label: `${c.name} ${c.logo ? `(${c.logo}) — ${c.symbol}` : ""}`,
  }));

  const selectedCrypto = CRYPTOCURRENCIES.find(
    (c) => c.id === selectedCryptoId,
  );
  const availableNetworks = selectedCrypto?.networks || [];

  const handleSelect = (option: { value: string; label: string } | null) => {
    const value = option?.value || "";
    setSelectedCryptoId(value);

    const foundCrypto = CRYPTOCURRENCIES.find((c) => c.id === value) || null;
    setSelectedCrypto(foundCrypto);

    // reset wallets when crypto changes
    setWallets([{ id: crypto.randomUUID(), network: "", address: "" }]);
  };

  const handleAddWallet = () => {
    setWallets((prev) => [
      ...prev,
      { id: crypto.randomUUID(), network: "", address: "" },
    ]);
  };

  const handleRemoveWallet = (id: string) => {
    setWallets((prev) => prev.filter((w) => w.id !== id));
  };

  const handleChange = (
    id: string,
    field: keyof WalletInput,
    value: string,
  ) => {
    setWallets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, [field]: value } : w)),
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full h-96  p-4 sm:p-6 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg space-y-6"
    >
      <h3 className="text-lg sm:text-xl font-semibold text-center">
        {adminCryptoFormMode === "adminAdd" ? "Add" : "Edit"} Admin Crypto
        Wallets
      </h3>

      {/* ✅ Searchable crypto selector */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Select Cryptocurrency *
        </label>
        <Select
          options={options}
          onChange={handleSelect}
          value={options.find((opt) => opt.value === selectedCryptoId) || null}
          placeholder="Search or select a cryptocurrency..."
          isSearchable
          className="text-sm sm:text-base"
          styles={{
            control: (base, state) => ({
              ...base,
              backgroundColor: document.documentElement.classList.contains(
                "dark",
              )
                ? "#374151" // gray-700
                : "#F9FAFB", // gray-50
              borderColor: state.isFocused
                ? document.documentElement.classList.contains("dark")
                  ? "#9CA3AF" // gray-400
                  : "#111827" // gray-900
                : document.documentElement.classList.contains("dark")
                  ? "#4B5563" // gray-600
                  : "#D1D5DB", // gray-300
              borderRadius: "0.5rem",
              minHeight: "2.5rem",
              color: document.documentElement.classList.contains("dark")
                ? "#F3F4F6"
                : "#111827",
              boxShadow: state.isFocused ? "0 0 0 1px #10B981" : "none", // emerald-500
              "&:hover": {
                borderColor: "#10B981", // emerald-500
              },
            }),
            menu: (base) => ({
              ...base,
              zIndex: 50,
              backgroundColor: document.documentElement.classList.contains(
                "dark",
              )
                ? "#1F2937" // gray-800
                : "#FFFFFF", // white
              color: document.documentElement.classList.contains("dark")
                ? "#E5E7EB"
                : "#111827",
              borderRadius: "0.5rem",
              overflow: "hidden",
            }),
            option: (base, { isFocused, isSelected }) => ({
              ...base,
              backgroundColor: isSelected
                ? "#10B981"
                : isFocused
                  ? document.documentElement.classList.contains("dark")
                    ? "#374151" // gray-700 hover
                    : "#F3F4F6" // gray-100 hover
                  : "transparent",
              color: isSelected
                ? "#FFFFFF"
                : document.documentElement.classList.contains("dark")
                  ? "#E5E7EB"
                  : "#111827",
              cursor: "pointer",
            }),
            singleValue: (base) => ({
              ...base,
              color: document.documentElement.classList.contains("dark")
                ? "#F3F4F6"
                : "#111827",
            }),
            input: (base) => ({
              ...base,
              color: document.documentElement.classList.contains("dark")
                ? "#F3F4F6"
                : "#111827",
            }),
            placeholder: (base) => ({
              ...base,
              color: document.documentElement.classList.contains("dark")
                ? "#9CA3AF"
                : "#6B7280",
            }),
          }}
        />
      </div>

      {/* Wallet rows (unchanged) */}
      {selectedCrypto && (
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm sm:text-base font-medium">
              Wallet Addresses for {selectedCrypto.name}
            </h4>
            <button
              type="button"
              onClick={handleAddWallet}
              className="ml-2 inline-flex items-center px-3 py-1.5 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100 rounded-lg text-sm"
            >
              + Add Wallet
            </button>
          </div>

          <div className="space-y-5">
            {wallets.map((w, idx) => (
              <div
                key={w.id}
                className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex-1 min-w-0">
                    <label className="block text-sm font-medium mb-1">
                      Network
                    </label>
                    <select
                      value={w.network}
                      onChange={(e) =>
                        handleChange(w.id, "network", e.target.value)
                      }
                      className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600 text-sm"
                      required
                    >
                      <option value="">Select network...</option>
                      {availableNetworks.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex-1 min-w-0">
                    <label className="block text-sm font-medium mb-1">
                      Address
                    </label>
                    <input
                      type="text"
                      value={w.address}
                      onChange={(e) =>
                        handleChange(w.id, "address", e.target.value)
                      }
                      placeholder={`Address ${idx + 1}`}
                      className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600 text-sm"
                      required
                    />
                  </div>
                </div>

                {wallets.length > 1 && (
                  <div className="flex justify-end mt-2">
                    <button
                      type="button"
                      onClick={() => handleRemoveWallet(w.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submit + Cancel */}
      <div className="flex flex-row justify-between space-x-4 pt-4">
        <button
          type="button"
          onClick={handleCancel}
          className="w-full py-2 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-2xl font-medium"
        >
          Cancel
        </button>
        <button
          disabled={isLoading}
          type="submit"
          className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-medium"
        >
          {isLoading ? "Submitting..." : "Submit"}
        </button>
      </div>
    </form>
  );
};

export default AdminCryptoForm;
