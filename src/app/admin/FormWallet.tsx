import useAdminDashboard, {
  WalletInput,
} from "@/components/admin/useAdminDashboard";
import { useAppStore } from "@/store/useApp";
import { Network } from "@/types/appTypes";
import { getMyCrypto } from "@/utils";
import { FC, useState } from "react";

const FormWallet: FC = ({}) => {
  const { selectedWallet } = useAppStore();
  const { adminWallets } = useAdminDashboard();
  const [wallets, setWallets] = useState<WalletInput[]>([
    { id: crypto.randomUUID(), network: "", address: "" },
  ]);
  const handleChange = (
    id: string,
    field: keyof WalletInput,
    value: string,
  ) => {
    setWallets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, [field]: value } : w)),
    );
  };
  if (!selectedWallet) return;

  const myCrypto = getMyCrypto(selectedWallet.adminCryptoId, adminWallets);

  const availableNetworks = myCrypto?.networks as Network[];
  if (!availableNetworks) return;

  return (
    <div className="bg-white h-96 p-9 space-y-10">
      <div className="flex-1 min-w-0">
        <label className="block text-sm font-medium mb-1">Network</label>
        <select
          value={selectedWallet.network}
          onChange={(e) =>
            handleChange(selectedWallet.id, "network", e.target.value)
          }
          className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600 text-sm"
          required
        >
          <option value="">Select network...</option>
          {availableNetworks.map((n, idx) => (
            <option key={idx} value={n.id}>
              {n.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex-1 min-w-0">
        <label className="block text-sm font-medium mb-1">Address</label>
        <input
          type="text"
          value={selectedWallet.address}
          onChange={(e) =>
            handleChange(selectedWallet.id, "address", e.target.value)
          }
          placeholder={`Address ${selectedWallet.address}`}
          className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-600 text-sm"
          required
        />
      </div>
    </div>
  );
};

export default FormWallet;
