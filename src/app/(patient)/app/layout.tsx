import { PatientShellLayout } from "@/components/layouts/patient-shell-layout";

export default function PatientAppLayout({ children }: { children: React.ReactNode }) {
  return <PatientShellLayout>{children}</PatientShellLayout>;
}
