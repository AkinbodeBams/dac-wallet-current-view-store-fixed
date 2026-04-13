"use client";
import { JSX } from "react";

import AdminCryptoForm from "./AdminCryptoForm";
import FormWallet from "./FormWallet";
import EditAdminCryptoForm from "./EditAdminCryptoForm";
import useAdminDashboard from "@/components/admin/useAdminDashboard";
import UserCryptoTile from "@/components/admin/components/UserTIle";
import ConsultationTile from "@/components/admin/components/ConsultationTile";
import RecoveryRequestTile from "@/components/admin/components/RecoveryTile";
import { ModalView, useModalStore } from "@/store/useModalStore";
import AdminDashboard from "@/components/admin/AdminDashboard";
import Modal from "@/components/Modal";

const Page = ({}) => {
  const { closeModal, isOpen, view } = useModalStore();
  const { selectedAdminCrypto } = useAdminDashboard();
  const views: Partial<Record<ModalView, JSX.Element>> = {
    addAdminCrypto: <AdminCryptoForm />,
    addWallet: <FormWallet />,
    editAdminForm: <EditAdminCryptoForm initialData={selectedAdminCrypto} />,
    userTile: <UserCryptoTile />,
  };

  return (
    <>
      <AdminDashboard />;
      <Modal isOpen={isOpen} onClose={closeModal}>
        {views[view]}
      </Modal>
    </>
  );
};

export default Page;
