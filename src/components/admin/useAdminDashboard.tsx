import { useAppStore } from "@/store/useApp";
import { useModalStore } from "@/store/useModalStore";
import { useNotificationStore } from "@/store/useNotificationStore";
import { CryptoCurrencyArray, User } from "@/types";
import { adminCrypto, consultations, recoveryRequest } from "@/types/appTypes";
import { getMyCrypto } from "@/utils";
import { FormEvent, useState } from "react";

export interface WalletInput {
  id: string;
  network: string;
  address: string;
}

export default function useAdminDashboard() {
  const { openModal } = useModalStore();
  const {
    adminWallets,
    setAdminWallets,
    adminCryptoWallet,
    setAdminCryptoWallet,
    setWalletFormData,
    setAdminCryptoFormMode,
    adminCryptoFormMode,
    setSelectedWallet,
    selectedWallet,
    selectedAdminCrypto,
    setSelectedAdminCrypto,
    setConsultations,
    consultations,
    setSelectedConsultation,
    setSelectedRecovery,
    setRecovery,
    recovery,
    selectedRecovery,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<
    "cryptos" | "wallets" | "users" | "analytics" | "consultations" | "recovery"
  >("cryptos");

  const [users, setUsers] = useState<User[]>([]);
  const [isAdminCryptoLoading, setIsAdminCryptoLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { showNotification } = useNotificationStore();

  const { setSelectedUser } = useAppStore();

  const [selectedCryptoId, setSelectedCryptoId] = useState("");
  const [wallets, setWallets] = useState<WalletInput[]>([
    { id: "crypto.randomUUID()", network: "", address: "" },
  ]);
  const [selectedCrypto, setSelectedCrypto] =
    useState<CryptoCurrencyArray | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { closeModal } = useModalStore();
  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      // Fetch users
      const [resAdminWallets, usersResponse, walletResponse] =
        await Promise.all([
          fetch(`/api/admin/crypto`, { method: "GET" }),
          fetch(`/api/admin/users`, { method: "GET" }),
          fetch(`/api/admin/wallet`, { method: "GET" }),
        ]);
      const [addAdminCryptoData, usersData, walletData] = await Promise.all([
        resAdminWallets.json(),
        usersResponse.json(),
        walletResponse.json(),
      ]);
      console.log(usersData);

      setUsers(usersData.data || []);
      setAdminCryptoWallet(walletData.data);

      setAdminWallets(
        Array.isArray(addAdminCryptoData.data) ? addAdminCryptoData.data : [],
      );
    } catch (error) {
      console.error("Error loading admin data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalUsers = users.length;
  console.log(totalUsers);

  const activeUsers = users.filter((us) => us.isActive).length;

  const totalWallets = adminCryptoWallet.length;
  const totalActiveWallets = adminCryptoWallet.filter(
    (wlt) => wlt.isActive,
  ).length;
  const totalCryptos = adminWallets.length;

  const handleAddCrypto = () => {
    setAdminCryptoFormMode("adminAdd");
    setSelectedCrypto(null);
    openModal("addAdminCrypto");
  };

  function handleCancel() {
    closeModal();
  }

  const handleEditCrypto = (cry: adminCrypto) => {
    console.log(cry);
    openModal("editAdminForm");
    setSelectedAdminCrypto(cry);
  };

  async function handleSubmitEdit(adminCrypto: adminCrypto) {
    console.log(adminCrypto);
  }

  const handleDeleteCrypto = async (cryptoId: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this cryptocurrency? This will delete all associated wallets.",
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/cryptos/${cryptoId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await loadAdminData();
      } else {
        throw new Error("Failed to delete crypto");
      }
    } catch (error) {
      console.error("Error deleting crypto:", error);
      alert("Failed to delete cryptocurrency");
    }
  };

  const handleDeleteWallet = async (walletId: string) => {
    if (!confirm("Are you sure you want to delete this wallet?")) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/wallets/${walletId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await loadAdminData();
      } else {
        throw new Error("Failed to delete wallet");
      }
    } catch (error) {
      console.error("Error deleting wallet:", error);
      alert("Failed to delete wallet");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!selectedCryptoId) {
      showNotification({
        type: "warning",
        message: `Please select a cryptocurrency.`,
      });

      return;
    }
    // Basic validation: each wallet must have network + address
    const invalid = wallets.some((w) => !w.network || !w.address);
    if (invalid) {
      showNotification({
        type: "warning",
        message: `Please provide network and address for every wallet.`,
      });

      return;
    }

    const payload = {
      name: selectedCrypto?.name,
      identifier: selectedCrypto?.symbol,
      logo: selectedCrypto?.logo,
      networks: selectedCrypto?.networks,
      currency: selectedCrypto?.symbol,
      color: selectedCrypto?.color,
      wallets: wallets.map((w) => ({
        id: w.id,
        network: w.network,
        address: w.address,
      })),
    };

    try {
      setIsLoading(true);
      const response = await fetch("/api/admin/crypto", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to create wallet");
      }

      const resData = await response.json();

      const newData = [
        ...adminWallets,
        resData.data,
      ] as unknown as adminCrypto[];
      setAdminWallets(newData);
      showNotification({
        type: "success",
        message: `Crypto Successfully added`,
      });
      // setAdminCryptoWallet(newData.wallets);
      closeModal();
    } catch (error) {
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  async function handleEditWallet(wallet: adminCrypto) {
    openModal("editAdminForm");
    setSelectedAdminCrypto(wallet);
  }

  const filteredCryptos = adminWallets.filter((crypto) => {
    return (
      crypto.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      crypto?.identifier.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const filteredWallets = adminCryptoWallet.filter((wallet) => {
    const cryptos = getMyCrypto(wallet.adminCryptoId, adminWallets);
    if (!cryptos) return;
    const { name, currency } = cryptos;
    return (
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wallet.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      currency.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const usersWithPendingTransactions = users
    .map((user) => {
      const pendingTransactions = (user.transactions || []).filter(
        (tx) => tx.status !== "completed",
      );

      return {
        ...user,
        transactions: pendingTransactions,
      };
    })
    .filter((user) => user.transactions.length > 0);
  const filteredUsers = users.filter(
    (user) =>
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  function handleSelectedUser(user: User) {
    setSelectedUser(user);
    openModal("userTile");
  }
  function handleSelectedConsultation(consultation: consultations) {
    setSelectedConsultation(consultation);
    openModal("consultationTile");
  }
  function handleSelectedRecovery(recovery: recoveryRequest) {
    setSelectedRecovery(recovery);
    openModal("recoveryTile");
  }
  return {
    handleSelectedConsultation,
    handleSelectedUser,
    loadAdminData,
    isLoading,
    setIsLoading,
    adminWallets,
    totalUsers,
    activeUsers,
    totalWallets,
    totalActiveWallets,
    totalCryptos,
    setActiveTab,
    activeTab,
    setSearchTerm,
    handleAddCrypto,
    filteredCryptos,
    // handleEditCrypto,
    handleDeleteCrypto,
    filteredWallets,
    handleDeleteWallet,
    searchTerm,
    filteredUsers,
    selectedCryptoId,
    setSelectedCrypto,
    wallets,

    setWallets,
    setSelectedCryptoId,
    handleSubmit,
    adminCryptoFormMode,
    handleEditWallet,
    handleCancel,
    selectedAdminCrypto,
    handleEditCrypto,
    isAdminCryptoLoading,
    handleSubmitEdit,
    setAdminWallets,
    closeModal,
    consultations,
    handleSelectedRecovery,
    recovery,
    selectedRecovery,
    usersWithPendingTransactions,
  };
}
