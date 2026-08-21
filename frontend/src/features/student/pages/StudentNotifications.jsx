import React from "react";
import NotificationsPage from "@/shared/components/NotificationsPage";
import { useAuth, DEFAULT_STUDENT_ID } from "@/shared/context/AuthContext";

export default function StudentNotifications() {
  const { currentUser } = useAuth();
  const userId = currentUser?.id || DEFAULT_STUDENT_ID;
  return <NotificationsPage role="student" userId={userId} />;
}
