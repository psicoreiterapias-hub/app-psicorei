import { redirect } from "next/navigation";

import { PATIENT_ROUTES } from "@/config/routes";

export default function PatientAppIndexPage() {
  redirect(PATIENT_ROUTES.dashboard);
}
